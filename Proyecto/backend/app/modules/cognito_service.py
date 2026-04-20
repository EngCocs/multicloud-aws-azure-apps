import base64
import hashlib
import hmac
import os

import boto3
from botocore.exceptions import ClientError


class CognitoServiceError(Exception):
    def __init__(self, message: str, code: str = 'CognitoError', status_code: int = 502):
        super().__init__(message)
        self.code = code
        self.status_code = status_code


def _get_required_env(var_name: str) -> str:
    value = os.getenv(var_name)
    if not value:
        raise CognitoServiceError(
            f'Falta configurar {var_name} en variables de entorno',
            code='ConfigError',
            status_code=500,
        )
    return value


def get_cognito_client():
    region = os.getenv('AWS_REGION', 'us-east-1')
    return boto3.client('cognito-idp', region_name=region)


def get_secret_hash(username: str) -> str:
    client_id = _get_required_env('COGNITO_CLIENT_ID')
    client_secret = os.getenv('COGNITO_CLIENT_SECRET')

    
    if not client_secret:
        return ''

    message = username + client_id
    digest = hmac.new(
        client_secret.encode('utf-8'),
        message.encode('utf-8'),
        hashlib.sha256,
    ).digest()
    return base64.b64encode(digest).decode('utf-8')


def iniciar_sesion_cognito(username: str, password: str):
    client = get_cognito_client()
    client_id = _get_required_env('COGNITO_CLIENT_ID')
    user_pool_id = os.getenv('COGNITO_USER_POOL_ID')

    auth_parameters = {
        'USERNAME': username,
        'PASSWORD': password,
    }

    secret_hash = get_secret_hash(username)
    if secret_hash:
        auth_parameters['SECRET_HASH'] = secret_hash

    try:
        response = client.initiate_auth(
            ClientId=client_id,
            AuthFlow='USER_PASSWORD_AUTH',
            AuthParameters=auth_parameters,
        )
        return response.get('AuthenticationResult', {})
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))

       
        if code == 'InvalidParameterException':
            try:
                user_auth_params = {
                    'USERNAME': username,
                }
                if secret_hash:
                    user_auth_params['SECRET_HASH'] = secret_hash

                user_auth_response = client.initiate_auth(
                    ClientId=client_id,
                    AuthFlow='USER_AUTH',
                    AuthParameters=user_auth_params,
                )

                if user_auth_response.get('AuthenticationResult'):
                    return user_auth_response.get('AuthenticationResult', {})

                if user_auth_response.get('ChallengeName') == 'SELECT_CHALLENGE':
                    select_challenge = {
                        'USERNAME': username,
                        'ANSWER': 'PASSWORD',
                        'PASSWORD': password,
                    }
                    if secret_hash:
                        select_challenge['SECRET_HASH'] = secret_hash

                    user_auth_response = client.respond_to_auth_challenge(
                        ClientId=client_id,
                        ChallengeName='SELECT_CHALLENGE',
                        Session=user_auth_response.get('Session'),
                        ChallengeResponses=select_challenge,
                    )

                if user_auth_response.get('ChallengeName') == 'PASSWORD':
                    password_challenge = {
                        'USERNAME': username,
                        'PASSWORD': password,
                    }
                    if secret_hash:
                        password_challenge['SECRET_HASH'] = secret_hash

                    user_auth_response = client.respond_to_auth_challenge(
                        ClientId=client_id,
                        ChallengeName='PASSWORD',
                        Session=user_auth_response.get('Session'),
                        ChallengeResponses=password_challenge,
                    )

                if user_auth_response.get('AuthenticationResult'):
                    return user_auth_response.get('AuthenticationResult', {})
            except ClientError as user_auth_exc:
                code = user_auth_exc.response.get('Error', {}).get('Code', 'ClientError')
                message = user_auth_exc.response.get('Error', {}).get('Message', str(user_auth_exc))

        
        if code == 'InvalidParameterException' and user_pool_id:
            admin_flows = ['ADMIN_USER_PASSWORD_AUTH', 'ADMIN_NO_SRP_AUTH']
            for admin_flow in admin_flows:
                try:
                    admin_response = client.admin_initiate_auth(
                        UserPoolId=user_pool_id,
                        ClientId=client_id,
                        AuthFlow=admin_flow,
                        AuthParameters=auth_parameters,
                    )
                    return admin_response.get('AuthenticationResult', {})
                except ClientError as admin_exc:
                    code = admin_exc.response.get('Error', {}).get('Code', 'ClientError')
                    message = admin_exc.response.get('Error', {}).get('Message', str(admin_exc))

        status_code = 401 if code in {
            'NotAuthorizedException',
            'UserNotFoundException',
            'UserNotConfirmedException',
            'PasswordResetRequiredException',
        } else 502
        raise CognitoServiceError(message, code=code, status_code=status_code)


def registrar_usuario_cognito(username: str, password: str, nombre_completo: str):
    client = get_cognito_client()
    client_id = _get_required_env('COGNITO_CLIENT_ID')

    request_data = {
        'ClientId': client_id,
        'Username': username,
        'Password': password,
        'UserAttributes': [
            {'Name': 'email', 'Value': username},
            {'Name': 'name', 'Value': nombre_completo},
        ],
    }

    secret_hash = get_secret_hash(username)
    if secret_hash:
        request_data['SecretHash'] = secret_hash

    try:
        response = client.sign_up(**request_data)
        user_sub = response.get('UserSub')
        if not user_sub:
            raise CognitoServiceError(
                'No se pudo obtener UserSub desde Cognito',
                code='SignupMissingSub',
                status_code=502,
            )
        return user_sub
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))
        status_code = 400 if code in {
            'UsernameExistsException',
            'InvalidPasswordException',
            'InvalidParameterException',
        } else 502
        raise CognitoServiceError(message, code=code, status_code=status_code)


def confirmar_registro_cognito(username: str, confirmation_code: str):
    client = get_cognito_client()
    client_id = _get_required_env('COGNITO_CLIENT_ID')

    request_data = {
        'ClientId': client_id,
        'Username': username,
        'ConfirmationCode': confirmation_code,
    }

    secret_hash = get_secret_hash(username)
    if secret_hash:
        request_data['SecretHash'] = secret_hash

    try:
        client.confirm_sign_up(**request_data)
        return
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))

        if code == 'NotAuthorizedException' and 'CONFIRMED' in message.upper():
            return

        status_code = 400 if code in {
            'CodeMismatchException',
            'ExpiredCodeException',
            'NotAuthorizedException',
            'InvalidParameterException',
            'UserNotFoundException',
        } else 502
        raise CognitoServiceError(message, code=code, status_code=status_code)


def actualizar_atributos_cognito(username: str, attributes: dict):
    if not attributes:
        return

    user_pool_id = _get_required_env('COGNITO_USER_POOL_ID')
    client = get_cognito_client()

    user_attributes = [
        {'Name': key, 'Value': value}
        for key, value in attributes.items()
        if value is not None and value != ''
    ]

    if not user_attributes:
        return

    try:
        client.admin_update_user_attributes(
            UserPoolId=user_pool_id,
            Username=username,
            UserAttributes=user_attributes,
        )
    except ClientError as exc:
        code = exc.response.get('Error', {}).get('Code', 'ClientError')
        message = exc.response.get('Error', {}).get('Message', str(exc))
        status_code = 404 if code == 'UserNotFoundException' else 502
        raise CognitoServiceError(message, code=code, status_code=status_code)
