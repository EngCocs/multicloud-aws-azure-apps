import os

import boto3
from botocore.exceptions import ClientError


def crear_coleccion():
    region = os.getenv('AWS_REGION', 'us-east-1')
    collection_id = os.getenv('REKOGNITION_COLLECTION_ID', 'usuarios_fiusac')

    client = boto3.client('rekognition', region_name=region)

    try:
        client.create_collection(CollectionId=collection_id)
        print(f"Coleccion '{collection_id}' creada con exito.")
    except client.exceptions.ResourceAlreadyExistsException:
        print(f"La coleccion '{collection_id}' ya existe.")
    except ClientError as exc:
        print(f"Error creando coleccion: {exc}")


if __name__ == '__main__':
    crear_coleccion()
