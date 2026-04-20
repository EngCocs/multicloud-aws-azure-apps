import base64
import binascii
import os

import boto3
from botocore.exceptions import ClientError


class RekognitionServiceError(Exception):
    def __init__(self, message: str, code: str = 'RekognitionError', status_code: int = 502):
        super().__init__(message)
        self.code = code
        self.status_code = status_code


def _get_client():
    region = os.getenv('AWS_REGION', 'us-east-1')
    return boto3.client('rekognition', region_name=region)


def _get_collection_id() -> str:
    return os.getenv('REKOGNITION_COLLECTION_ID', 'usuarios_fiusac')


def decode_base64_image(image_data: str) -> bytes:
    if not image_data:
        raise RekognitionServiceError('No se recibió imagen para procesar', code='InvalidImage', status_code=400)

    payload = image_data
    if ',' in image_data:
        payload = image_data.split(',', 1)[1]

    try:
        return base64.b64decode(payload)
    except (binascii.Error, ValueError):
        raise RekognitionServiceError(
            'Formato de imagen base64 inválido',
            code='InvalidImage',
            status_code=400,
        )


def ensure_collection_exists() -> str:
    client = _get_client()
    collection_id = _get_collection_id()

    try:
        client.create_collection(CollectionId=collection_id)
    except client.exceptions.ResourceAlreadyExistsException:
        pass
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))
        raise RekognitionServiceError(message, code=code, status_code=502)

    return collection_id


def indexar_cara_usuario(image_bytes: bytes, usuario_id: int):
    collection_id = ensure_collection_exists()
    client = _get_client()

    try:
        response = client.index_faces(
            CollectionId=collection_id,
            Image={'Bytes': image_bytes},
            ExternalImageId=str(usuario_id),
            MaxFaces=1,
            DetectionAttributes=['DEFAULT'],
        )
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))
        raise RekognitionServiceError(message, code=code, status_code=502)

    face_records = response.get('FaceRecords', [])
    if not face_records:
        raise RekognitionServiceError(
            'No se detectó un rostro válido en la imagen',
            code='NoFaceDetected',
            status_code=400,
        )

    return face_records[0]['Face']['FaceId']


def login_facial(image_bytes: bytes, threshold: int = 90):
    collection_id = ensure_collection_exists()
    client = _get_client()

    try:
        response = client.search_faces_by_image(
            CollectionId=collection_id,
            Image={'Bytes': image_bytes},
            MaxFaces=1,
            FaceMatchThreshold=threshold,
        )
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))
        if code == 'InvalidParameterException' and 'no face' in message.lower():
            raise RekognitionServiceError(
                'No se detectó un rostro en la imagen enviada',
                code='NoFaceDetected',
                status_code=400,
            )
        raise RekognitionServiceError(message, code=code, status_code=502)

    matches = response.get('FaceMatches', [])
    if not matches:
        raise RekognitionServiceError(
            'No se reconoció el rostro',
            code='FaceNotMatched',
            status_code=401,
        )

    match = matches[0]
    face = match.get('Face', {})

    return {
        'face_id': face.get('FaceId'),
        'external_image_id': face.get('ExternalImageId'),
        'similarity': match.get('Similarity', 0),
    }


def obtener_etiquetas(image_bytes: bytes, max_labels: int = 5, min_confidence: int = 80):
    client = _get_client()

    try:
        response = client.detect_labels(
            Image={'Bytes': image_bytes},
            MaxLabels=max_labels,
            MinConfidence=min_confidence,
        )
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))
        raise RekognitionServiceError(message, code=code, status_code=502)

    labels = [label.get('Name') for label in response.get('Labels', []) if label.get('Name')]
    return labels
