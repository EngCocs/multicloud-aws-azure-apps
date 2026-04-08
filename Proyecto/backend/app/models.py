
from .extensions import db
from sqlalchemy.dialects.postgresql import UUID, ENUM
import uuid

class Usuario(db.Model):
    __tablename__ = 'usuarios'
    usuario_id = db.Column(db.Integer, primary_key=True)
    cognito_id = db.Column(db.String(255), unique=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    nombre_completo = db.Column(db.String(100), nullable=False)
    correo = db.Column(db.String(100), unique=True, nullable=False)
    dpi = db.Column(db.String(20), unique=True, nullable=False)
    password_hash = db.Column(db.Text, nullable=False)
    foto_perfil_url = db.Column(db.Text, nullable=False)
    fecha_registro = db.Column(db.DateTime, server_default=db.func.current_timestamp())
    publicaciones = db.relationship('Publicacion', backref='usuario', lazy=True)
    comentarios = db.relationship('Comentario', backref='usuario', lazy=True)

class SolicitudAmistad(db.Model):
    __tablename__ = 'solicitudes_amistad'
    solicitud_id = db.Column(db.Integer, primary_key=True)
    emisor_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'))
    receptor_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'))
    estado = db.Column(ENUM('pendiente', 'aceptada', 'rechazada', name='status_solicitud'), default='pendiente')
    fecha_envio = db.Column(db.DateTime, server_default=db.func.current_timestamp())

class Amigo(db.Model):
    __tablename__ = 'amigos'
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'), primary_key=True)
    amigo_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'), primary_key=True)
    fecha_amistad = db.Column(db.DateTime, server_default=db.func.current_timestamp())

class Publicacion(db.Model):
    __tablename__ = 'publicaciones'
    publicacion_id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'))
    imagen_url = db.Column(db.Text, nullable=False)
    descripcion = db.Column(db.Text)
    fecha_publicacion = db.Column(db.DateTime, server_default=db.func.current_timestamp())
    etiquetas = db.relationship('EtiquetaPublicacion', backref='publicacion', lazy=True)
    comentarios = db.relationship('Comentario', backref='publicacion', lazy=True)

class EtiquetaPublicacion(db.Model):
    __tablename__ = 'etiquetas_publicacion'
    etiqueta_id = db.Column(db.Integer, primary_key=True)
    publicacion_id = db.Column(db.Integer, db.ForeignKey('publicaciones.publicacion_id', ondelete='CASCADE'))
    etiqueta = db.Column(db.String(50), nullable=False)

class Comentario(db.Model):
    __tablename__ = 'comentarios'
    comentario_id = db.Column(db.Integer, primary_key=True)
    publicacion_id = db.Column(db.Integer, db.ForeignKey('publicaciones.publicacion_id', ondelete='CASCADE'))
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'))
    contenido = db.Column(db.Text, nullable=False)
    fecha_comentario = db.Column(db.DateTime, server_default=db.func.current_timestamp())

class MensajeChat(db.Model):
    __tablename__ = 'mensajes_chat'
    mensaje_id = db.Column(db.Integer, primary_key=True)
    emisor_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'))
    receptor_id = db.Column(db.Integer, db.ForeignKey('usuarios.usuario_id', ondelete='CASCADE'))
    contenido = db.Column(db.Text, nullable=False)
    leido = db.Column(db.Boolean, default=False)
    fecha_envio = db.Column(db.DateTime, server_default=db.func.current_timestamp())
