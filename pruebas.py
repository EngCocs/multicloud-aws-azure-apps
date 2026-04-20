import json

def lambda_handler(event, context):
    intent_name = event['sessionState']['intent']['name']
    
    # Intentamos obtener lo que el usuario preguntó específicamente
    # Si no usas slots, usaremos el texto que el usuario escribió (inputTranscript)
    query = event['inputTranscript'].lower()
    
    respuesta = ""

    if intent_name == "ConsultarHorarios":

        if "horarios" in query or "atención" in query:
         respuesta = "Los horarios de atención de la Unidad de Control Académico de la Facultad de Ingeniería de la USAC son de 08:00 a 13:00 horas y de 14:00 a 19:00 horas, de lunes a viernes."

        elif "fin de semana" in query or "sábado" in query or "domingo" in query:
         respuesta = "La Facultad de Ingeniería de la USAC en el Campus Central no ofrece horarios de atención administrativa los fines de semana, ya que las oficinas operan en jornadas de lunes a viernes."

        elif "cursos" in query or "clases" in query:
         respuesta = "Para econocer los horarios de los cursos, te recomiendo consultar el portal de ingeniería o la plataforma de asignación de cursos(https://www.ingenieria.usac.edu.gt/), donde se publican los horarios específicos para cada semestre"

        elif "ubicacion" in query or "Ubicacion" in query or "ubica" in query or "ubicada" in query:
         respuesta = "La Facultad de Ingeniería de la USAC se encuentra ubicada en la Ciudad Universitaria, Zona 12 de la Ciudad de Guatemala, específicamente en el extremo noroeste del campus\nLas dependencias principales y las escuelas se ubican en varios edificios de denominación T (T-1, T-3, T-4, T-5, T-6, T-7) y en el Edificio S-12 para el área común de primer ingreso."

        elif "contacto" in query or "telefono" in query :
         respuesta = "Puedes contactar a la Facultad de Ingeniería de la USAC a través de los siguientes medios:\n\nTeléfono: +502 24189100 (extensiones específicas para cada departamento)\nCorreo electrónico: desarrollo_cci@ingenieria.usac.edu.gt, webmaster@ing.usac.edu.gt, tambien puede entonctar nuestros contacto en la página web oficial de la facultad https://www.ingenieria.usac.edu.gt/"

    elif intent_name == "Preguntas_Frecuentes":

        # Lógica de búsqueda por palabras clave en la pregunta del usuario
        #1¿Cómo obtengo acceso a la página de ingeniería?
        if "acceso" in query or "crear usuario" in query:
            respuesta = "Para poder acceder al portal de ingeniería por primera vez, usted debe:\n\na. Ir a la página https://www.ingenieria.usac.edu.gt/\nb. En el menú 'Inicio de sesión' buscar la opción 'crear usuario'\nc. En la ventana emergente ingrese lo siguiente:\n\nI. El número de registro académico en el campo Usuario\nII. El número de DPI\nIII. La fecha de nacimiento\nIV. El correo electrónico a registrar\nV. Ingresar dos veces la contraseña que desea registrar\nVI. Por último presionar el botón 'Crear'"
        #2¿Cómo puedo recuperar la clave de mi usuario de ingeniería?
        elif "recuperar" in query or "clave" in query or "contraseña" in query:
            respuesta = "Para recuperar la contraseña de su usuario de Ingeniería, usted debe:\n\na. Ir a la página https://www.ingenieria.usac.edu.gt/\nb. En el menú 'Inicio de sesión' buscar la opción 'Ir a portal'\nc. En esta página busque el enlace '¿Olvidó su contraseña?'\nd. Ingrese su número de DPI y presione el botón 'Enviar'\ne. Recibirá un correo en la cuenta que tiene registrada en el portal estudiantil, siga los pasos que se le indican."
        
        #3¿Tengo correo de ingeniería?
        elif "correo" in query:
            respuesta = "Sí, a todos los estudiantes inscritos se les crea un correo en correo.ingenieria.usac.edu.gt.\n\nLa contraseña para poder ingresar es la misma que utiliza para ingresar al portal estudiantil y la cuenta es: <número_de_dpi>@ingenieria.usac.edu.gt"
        
        #4¿Cómo me asigno cursos si soy de primer ingreso?
        elif "primer ingreso" in query or "asignarme cursos" in query:
            respuesta = "A los estudiantes de primer ingreso y con carnet del año en curso se les asigna automáticamente, no es necesario que realicen el procedimiento en el portal de ingeniería.\n\nEsto aplica única y exclusivamente para el primer semestre. Luego del primer semestre, los estudiantes son responsables de su asignación (incluyendo curso de vacaciones de junio)."
        #5. ¿Por qué no me han cargado cursos que Junta Directiva ya me aprobó para asignación?
        elif "Junta Directiva" in query or "aprobo" in query:
            respuesta = "Posibles causas por las que no se le han cargado los cursos que le aprobaron son:\n\na. Datos incompletos (falta sección, el nombre o código de curso no coinciden)\nb. Datos incorrectos (el curso no pertenece a la carrera o no está inscrito en la carrera)\nc. La resolución no ha llegado a Centro de Cálculo o a la oficina de Control Académico"
        #6. ¿Cuáles son las restricciones para llevar retrasada única?
        elif "retrasada unica" in query or "retrasada única" in query:
            respuesta = "Debe haber llevado el curso que se quiere como retrasada única en el semestre inmediato anterior, haber llegado a zona mínima y haber pagado y asignado la segunda retrasada.\n\nLa retrasada única siempre deberá aprobarse antes del(los) curso(s) congelado(s); es decir, en finales o primera retrasada.\n\nPara el congelado, se deberá llegar a zona mínima de congelamiento (60% de la zona del curso, es decir, 45 puntos) para tener derecho a examen.\n\nEl congelado deberá aprobarse después de la retrasada única (en primera o segunda retrasada). Si el curso congelado lleva laboratorio, deberá aprobar dicho laboratorio para tener derecho tanto a zona como a examen."
        #7. ¿Por qué no puedo hacer la suficiencia de un curso?
        elif "suficiencia" in query:
            respuesta = "El requisito para poder hacer la suficiencia de un curso es no haberlo cursado anteriormente y no haber intentado hacer una suficiencia de ese mismo curso anteriormente."
        #8. ¿Cuántas oportunidades tengo de realizar o modificar mi asignación?
        elif " oportunidades" in query or "modificar" in query:
            respuesta = "Durante el período de asignación regular, un estudiante puede realizar 5 asignaciones completas, durante las cuales podrá agregar o quitar cursos de su asignación.\n\nUna vez utilizadas las 5 asignaciones, la asignación no podrá ser modificada."
        #9. ¿Por qué no me puedo asignar un curso en una sección específica?
        elif "especifica" in query or "específica" in query:
            respuesta = "En algunos casos existen restricciones para secciones de cursos, por ejemplo:\n\na. Secciones para carnets pares/impares\nb. Secciones para carreras específicas\nc. Cuando el cupo de la sección ya se llenó"
        #10. ¿Porque no me aparece mi nota de laboratorio si esta vigente áun?
        elif "nota" in query:
            respuesta = "Si se ha aprobado el laboratorio de un curso y la nota se encuentra aún vigente, entonces la misma estará disponible en la opción 'Notas' de la app 'Datos estudiantiles' al momento de la habilitación del ingreso de notas de exámenes finales correspondiente."
        #11. ¿Qué puedo hacer si no me pude asignar un curso en la asignación regular?
        elif "regular" in query:
            respuesta = "Con causas justificadas puede pedir la asignación de uno o más cursos a Junta Directiva, pero esto conlleva una penalización por créditos según la fecha en que se realice esta petición."
        #12. ¿Qué cantidad de créditos puedo asignarme?
        elif "créditos" in query or "creditos" in query:
            respuesta = "Según el normativo de evaluación y promoción de los estudiantes de pregrado de la Facultad de Ingeniería, el número máximo de créditos permitidos para un estudiante es:\n\nPromedio - Cantidad máxima de créditos\nEntre 61 y 70 - 36\nEntre 71 y 75 - 40\nEntre 76 y 85 - 44\nEntre 86 y 100 - 48"
        #13. ¿Cuál es el requisito para llevar cursos en modo Pre-Post? 
        elif "Pre-Post" in query or "pre-post" in query:
            respuesta = "El requisito es ser estudiante de cierre (tener 215 créditos aprobados para carreras simples y 260 para carreras combinadas), no haber hecho Pre-Post anteriormente y cerrar en el semestre, curso de vacaciones o 2da retrasada perteneciente al semestre en el que solicitó la asignación del Pre y Post."
        #14. ¿Cuál es el procedimiento para el alquiler de Toga?
        elif "Toga" in query or "toga" in query:
            respuesta = "El procedimiento para el alquiler de toga lo puede encontrar en el documento correspondiente de la facultad."
        #15. ¿Cómo realizo la actualización de CUI/DPI?
        elif "dpi" in query or "cui" in query or "actualizar" in query:
            respuesta = "Paso 1: Debe dirigirse a la página http://rye.usac.edu.gt/actualiza/, ingresar sus credenciales y completar el formulario.\n\nPaso 2: Ingresar con sus credenciales al portal de ingeniería.\n\nEn el área en la que se encuentran sus datos personales, en el campo DPI, colocar su CUI y luego dar clic en 'Modificar Datos'."
        
        # Si no detecta palabras clave, da el menú que te salía antes
        else:
            respuesta = "Tengo información sobre: acceso al portal, recuperar clave, correo, primer ingreso, créditos y actualización de DPI. ¿Sobre qué tienes duda?"
    # --- CASO 3: CUALQUIER OTRA INTENCIÓN (Fallback o Bienvenida) ---
    else:
        respuesta = "Lo siento, no tengo información sobre eso.\n\n ¿En qué más puedo apoyarte?"
    return {
        "sessionState": {
            "dialogAction": {"type": "Close"},
            "intent": {"name": intent_name, "state": "Fulfilled"}
        },
        "messages": [{"contentType": "PlainText", "content": respuesta}]
    }











