import os
import boto3
from botocore.exceptions import NoCredentialsError
from dotenv import load_dotenv
from werkzeug.utils import secure_filename

load_dotenv()

AWS_ACCESS_KEY_ID = os.getenv('AWS_ACCESS_KEY_ID')
AWS_SECRET_ACCESS_KEY = os.getenv('AWS_SECRET_ACCESS_KEY')
AWS_REGION = os.getenv('AWS_REGION')
S3_BUCKET = os.getenv('S3_BUCKET')
S3_PROFILE_FOLDER = os.getenv('S3_PROFILE_FOLDER')

s3 = boto3.client(
    's3',
    aws_access_key_id=AWS_ACCESS_KEY_ID,
    aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
    region_name=AWS_REGION
)

def upload_profile_image(file, filename=None):
    """
    Sube una imagen de perfil a S3 y retorna el URL público.
    :param file: archivo tipo FileStorage (Flask)
    :param filename: nombre opcional para el archivo en S3
    :return: URL público de la imagen subida
    """
    if not filename:
        filename = secure_filename(file.filename)
    s3_key = f"{S3_PROFILE_FOLDER}/{filename}"
    try:
        s3.upload_fileobj(
            file,
            S3_BUCKET,
            s3_key,
            ExtraArgs={'ContentType': file.content_type}
        )
        url = f"https://{S3_BUCKET}.s3.{AWS_REGION}.amazonaws.com/{s3_key}"
        return url
    except NoCredentialsError:
        raise Exception("Credenciales de AWS no configuradas correctamente.")
    except Exception as e:
        raise Exception(f"Error al subir imagen a S3: {str(e)}")
