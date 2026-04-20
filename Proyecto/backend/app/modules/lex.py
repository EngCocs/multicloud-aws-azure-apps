from flask import Blueprint, request, jsonify
import os
import boto3
from botocore.exceptions import BotoCoreError, ClientError

lex_bp = Blueprint('lex', __name__)


@lex_bp.route('/lex/chat', methods=['POST', 'OPTIONS'])
def chat_lex():
    if request.method == 'OPTIONS':
        response = jsonify({'message': 'OK'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST')
        return response

    data = request.get_json(silent=True) or {}
    user_message = (data.get('message') or '').strip()
    session_id = (data.get('session_id') or 'anonymous')

    if not user_message:
        return jsonify({'error': 'El campo message es obligatorio'}), 400

    
    bot_id = os.getenv('LEX_BOT_ID', 'CHNL08AQVI')
    bot_alias_id = os.getenv('LEX_BOT_ALIAS_ID', 'TSTALIASID')
    locale_id = os.getenv('LEX_LOCALE_ID', 'es_US')
    aws_region = os.getenv('AWS_REGION', 'us-east-1')

    
    locale_aliases = {
        'Spanish (ES)': 'es_ES',
        'Spanish (US)': 'es_US',
        'es': 'es_ES',
    }
    locale_id = locale_aliases.get(locale_id, locale_id)

    try:
        client = boto3.client('lexv2-runtime', region_name=aws_region)
        lex_response = client.recognize_text(
            botId=bot_id,
            botAliasId=bot_alias_id,
            localeId=locale_id,
            sessionId=session_id,
            text=user_message,
        )

        messages = lex_response.get('messages', [])
        bot_message = 'No pude generar una respuesta en este momento.'

        if messages:
            first_message = messages[0]
            bot_message = first_message.get('content') or bot_message

        response = jsonify({
            'message': bot_message,
            'session_id': session_id,
            'intent': (lex_response.get('sessionState') or {}).get('intent', {}).get('name')
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 200

    except (BotoCoreError, ClientError) as exc:
        return jsonify({'error': f'Error con AWS Lex: {str(exc)}'}), 502
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500
