(function () {
  'use strict';

  var CHAVE_IDIOMA = 'idiomaPropostaPro';
  var LOCALES = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };
  var idiomaApp = 'pt';
  var tituloOriginal = document.title;
  var originais = new WeakMap();

  /* ======================= DICIONÁRIO (português, inglês, espanhol) ======================= */
  var LISTA = [
    /* ===== Versão 2: layout novo, editor, documento e pagamento automático ===== */
    ["Menu principal", "Main menu", "Menú principal"],
    ["Nova proposta", "New proposal", "Nueva propuesta"],
    ["Idioma", "Language", "Idioma"],
    ["⚡ PRO", "⚡ PRO", "⚡ PRO"],
    ["Crie, envie e acompanhe suas propostas comerciais.", "Create, send and track your business proposals.", "Crea, envía y sigue tus propuestas comerciales."],
    ["Ver exemplo", "See example", "Ver ejemplo"],
    ["Opcional", "Optional", "Opcional"],
    ["Buscar cliente...", "Search client...", "Buscar cliente..."],
    ["Modelos de escopo", "Scope templates", "Plantillas de alcance"],
    ["Comece cada linha com \"-\" para virar um item com marcador no PDF.", "Start each line with \"-\" to make it a bullet point in the PDF.", "Empieza cada línea con \"-\" para que sea una viñeta en el PDF."],
    ["✓ Documento completo com itens, condições e Pix", "✓ Full document with items, terms and Pix", "✓ Documento completo con ítems, condiciones y Pix"],
    ["Logotipo da Empresa", "Company Logo", "Logotipo de la Empresa"],
    ["O logotipo aparece no PDF no plano PRO.", "The logo appears on the PDF with the PRO plan.", "El logotipo aparece en el PDF con el plan PRO."],
    ["Cidade / UF", "City / State", "Ciudad / Estado"],
    ["Ex: São Luís - MA", "E.g.: São Luís - MA", "Ej.: São Luís - MA"],
    ["Tipo da chave Pix", "Pix key type", "Tipo de clave Pix"],
    ["Escolha...", "Choose...", "Elige..."],
    ["Telefone", "Phone", "Teléfono"],
    ["Chave aleatória", "Random key", "Clave aleatoria"],
    ["Com o tipo da chave informado, o PDF ganha um QR Code Pix com o valor certo para o cliente pagar.", "With the key type set, the PDF gets a Pix QR Code with the right amount for the client to pay.", "Con el tipo de clave informado, el PDF incluye un código QR Pix con el valor correcto para que el cliente pague."],
    ["Cor do documento", "Document color", "Color del documento"],
    ["Como o seu PDF vai ficar", "How your PDF will look", "Cómo quedará tu PDF"],
    ["Abrir maior", "Open larger", "Abrir más grande"],
    ["Mais", "More", "Más"],
    ["Mais ações", "More actions", "Más acciones"],
    ["Se o cliente estiver cadastrado, o contato é preenchido sozinho.", "If the client is registered, the contact is filled in automatically.", "Si el cliente está registrado, el contacto se completa solo."],
    ["E-mail do cliente", "Client email", "Correo del cliente"],
    ["Telefone do cliente", "Client phone", "Teléfono del cliente"],
    ["CNPJ / CPF do cliente", "Client tax ID", "ID fiscal del cliente"],
    ["Projeto", "Project", "Proyecto"],
    ["Itens e valores", "Items and prices", "Ítems y valores"],
    ["Descrição", "Description", "Descripción"],
    ["Qtd.", "Qty.", "Cant."],
    ["Valor unitário", "Unit price", "Precio unitario"],
    ["+ Adicionar item", "+ Add item", "+ Agregar ítem"],
    ["Remover item", "Remove item", "Quitar ítem"],
    ["Ex: Desenvolvimento do site", "E.g.: Website development", "Ej.: Desarrollo del sitio"],
    ["Desconto", "Discount", "Descuento"],
    ["Subtotal", "Subtotal", "Subtotal"],
    ["Total", "Total", "Total"],
    ["Condições", "Terms", "Condiciones"],
    ["Forma de pagamento", "Payment method", "Forma de pago"],
    ["À vista", "Single payment", "Al contado"],
    ["50% na aprovação + 50% na entrega", "50% on approval + 50% on delivery", "50% al aprobar + 50% en la entrega"],
    ["Entrada + parcelas", "Down payment + installments", "Entrada + cuotas"],
    ["Parcelado sem entrada", "Installments, no down payment", "En cuotas sin entrada"],
    ["Personalizado (escrever)", "Custom (write it)", "Personalizado (escribir)"],
    ["Entrada (%)", "Down payment (%)", "Entrada (%)"],
    ["Nº de parcelas", "No. of installments", "Nº de cuotas"],
    ["Como o cliente vai pagar", "How the client will pay", "Cómo pagará el cliente"],
    ["Ex: 3x no cartão ou boleto em 30 dias", "E.g.: 3 card installments or invoice in 30 days", "Ej.: 3 cuotas con tarjeta o boleto en 30 días"],
    ["Prazo de entrega", "Delivery time", "Plazo de entrega"],
    ["Ex: 30 dias úteis", "E.g.: 30 business days", "Ej.: 30 días hábiles"],
    ["Observações", "Notes", "Observaciones"],
    ["Ex: Despesas de viagem por conta do cliente. Inclui 2 rodadas de ajustes.", "E.g.: Travel expenses paid by the client. Includes 2 rounds of revisions.", "Ej.: Gastos de viaje a cargo del cliente. Incluye 2 rondas de ajustes."],
    ["Cancelar", "Cancel", "Cancelar"],
    ["Salvar proposta", "Save proposal", "Guardar propuesta"],
    ["Imprimir", "Print", "Imprimir"],
    ["Enviar", "Send", "Enviar"],
    ["Editar cliente", "Edit client", "Editar cliente"],
    ["Editar modelo", "Edit template", "Editar plantilla"],
    ["Editar proposta", "Edit proposal", "Editar propuesta"],
    ["Crie sua conta grátis para assinar", "Create your free account to subscribe", "Crea tu cuenta gratis para suscribirte"],
    ["No modo de demonstração não é possível assinar um plano. Crie uma conta em menos de 1 minuto: suas propostas ficam salvas na nuvem e você pode usar em qualquer aparelho.", "You can't subscribe to a plan in demo mode. Create an account in less than 1 minute: your proposals are saved in the cloud and you can use them on any device.", "En el modo demostración no es posible suscribirse a un plan. Crea una cuenta en menos de 1 minuto: tus propuestas quedan guardadas en la nube y puedes usarlas en cualquier dispositivo."],
    ["Continuar testando", "Keep testing", "Seguir probando"],
    ["Criar conta grátis", "Create free account", "Crear cuenta gratis"],
    ["Crie sua conta grátis abaixo. Leva menos de 1 minuto.", "Create your free account below. It takes less than 1 minute.", "Crea tu cuenta gratis abajo. Toma menos de 1 minuto."],
    ["Assinar Plano PRO", "Subscribe to PRO Plan", "Suscribirse al Plan PRO"],
    ["Pagamento confirmado!", "Payment confirmed!", "¡Pago confirmado!"],
    ["Seu plano PRO já está ativo. Aproveite propostas ilimitadas, com o seu logotipo e sem marca d'água.", "Your PRO plan is now active. Enjoy unlimited proposals, with your logo and no watermark.", "Tu plan PRO ya está activo. Disfruta propuestas ilimitadas, con tu logotipo y sin marca de agua."],
    ["Começar a usar", "Start using it", "Empezar a usar"],
    ["Abra o app do seu banco e escaneie a imagem acima ou use o Pix Copia e Cola abaixo.", "Open your banking app and scan the image above or use the Pix copy-and-paste code below.", "Abre la app de tu banco y escanea la imagen de arriba o usa el Pix Copia y Pega de abajo."],
    ["Abra o app do seu banco e escaneie a imagem acima ou use o Pix Copia e Cola abaixo. O plano é liberado na hora.", "Open your banking app and scan the image above or use the Pix copy-and-paste code below. The plan is activated right away.", "Abre la app de tu banco y escanea la imagen de arriba o usa el Pix Copia y Pega de abajo. El plan se activa al instante."],
    ["Aguardando o pagamento. O plano é liberado sozinho assim que o Pix cair.", "Waiting for payment. The plan is activated automatically as soon as the Pix arrives.", "Esperando el pago. El plan se activa solo en cuanto llegue el Pix."],
    ["Paguei e não liberou? Avise no WhatsApp", "Paid and not activated? Tell us on WhatsApp", "¿Pagaste y no se activó? Avísanos por WhatsApp"],
    ["O pagamento não foi concluído. Gere um novo Pix e tente de novo.", "The payment was not completed. Create a new Pix and try again.", "El pago no se completó. Genera un nuevo Pix e inténtalo de nuevo."],
    ["Vencida", "Expired", "Vencida"],
    ["Venceu em", "Expired on", "Venció el"],
    ["Válida até", "Valid until", "Válida hasta"],
    ["Criada em", "Created on", "Creada el"],
    ["item", "item", "ítem"],
    ["itens", "items", "ítems"],
    ["proposta", "proposal", "propuesta"],
    ["propostas", "proposals", "propuestas"],
    ["Negociação", "Negotiation", "Negociación"],
    ["Status", "Status", "Estado"],
    ["Crie a primeira em poucos minutos e envie um PDF bonito para o seu cliente.", "Create your first one in a few minutes and send a beautiful PDF to your client.", "Crea la primera en pocos minutos y envía un PDF bonito a tu cliente."],
    ["Criar minha primeira proposta", "Create my first proposal", "Crear mi primera propuesta"],
    ["Nenhuma proposta encontrada.", "No proposals found.", "No se encontraron propuestas."],
    ["Nenhum cliente encontrado.", "No clients found.", "No se encontraron clientes."],
    ["Enviar ao cliente", "Send to client", "Enviar al cliente"],
    ["Duplicar", "Duplicate", "Duplicar"],
    ["+ Proposta", "+ Proposal", "+ Propuesta"],
    ["Parabéns! Venda fechada.", "Congratulations! Deal closed.", "¡Felicitaciones! Venta cerrada."],
    ["Proposta duplicada.", "Proposal duplicated.", "Propuesta duplicada."],
    ["Proposta criada!", "Proposal created!", "¡Propuesta creada!"],
    ["Proposta atualizada!", "Proposal updated!", "¡Propuesta actualizada!"],
    ["Cliente atualizado!", "Client updated!", "¡Cliente actualizado!"],
    ["Modelo atualizado!", "Template updated!", "¡Plantilla actualizada!"],
    ["Informe o cliente.", "Enter the client.", "Indica el cliente."],
    ["Informe o título do projeto.", "Enter the project title.", "Indica el título del proyecto."],
    ["Sair sem salvar as alterações?", "Leave without saving changes?", "¿Salir sin guardar los cambios?"],
    ["A proposta está com valor zero. Deseja salvar assim mesmo?", "The proposal total is zero. Save anyway?", "La propuesta tiene valor cero. ¿Deseas guardarla de todos modos?"],
    ["Deseja excluir este modelo?", "Do you want to delete this template?", "¿Deseas eliminar esta plantilla?"],
    ["Substituir o escopo atual pelo modelo? (Cancelar = adicionar no final)", "Replace the current scope with the template? (Cancel = add to the end)", "¿Reemplazar el alcance actual por la plantilla? (Cancelar = agregar al final)"],
    ["Seu PRO está ativo até", "Your PRO is active until", "Tu PRO está activo hasta"],
    [". Se renovar antes, os dias são somados.", ". If you renew early, the days are added up.", ". Si renuevas antes, los días se suman."],
    ["Seu PRO está ativo.", "Your PRO is active.", "Tu PRO está activo."],
    ["Incluído no PRO", "Included in PRO", "Incluido en PRO"],
    ["acesso PRO por 30 dias (mensal) ou 365 dias (anual), sem renovação automática, liberado depois da confirmação do Pix.", "PRO access for 30 days (monthly) or 365 days (annual), with no automatic renewal, activated after the Pix payment is confirmed.", "acceso PRO por 30 días (mensual) o 365 días (anual), sin renovación automática, activado después de confirmar el Pix."],
    ["Depois de pagar, clique no botão verde da tela de pagamento. Ele abre o WhatsApp para você enviar o comprovante, e o plano é liberado assim que o pagamento é confirmado.", "After paying, click the green button on the payment screen. It opens WhatsApp so you can send the receipt, and the plan is activated as soon as the payment is confirmed.", "Después de pagar, haz clic en el botón verde de la pantalla de pago. Abre WhatsApp para que envíes el comprobante, y el plan se activa en cuanto se confirma el pago."],
    ["Clique em Nova proposta. Preencha o cliente, o projeto, os itens com preço e as condições de pagamento. A prévia do PDF aparece ao lado enquanto você digita.", "Click New proposal. Fill in the client, the project, the items with prices and the payment terms. The PDF preview shows up next to it as you type.", "Haz clic en Nueva propuesta. Completa el cliente, el proyecto, los ítems con precio y las condiciones de pago. La vista previa del PDF aparece al lado mientras escribes."],
    ["Em cada proposta, clique em Baixar PDF. No menu ⋯ você também pode Enviar ao cliente (no celular o PDF vai direto para o WhatsApp) ou Imprimir. No plano gratuito o PDF leva marca d'água.", "On each proposal, click Download PDF. In the ⋯ menu you can also Send to client (on phones the PDF goes straight to WhatsApp) or Print. On the free plan the PDF has a watermark.", "En cada propuesta, haz clic en Descargar PDF. En el menú ⋯ también puedes Enviar al cliente (en el celular el PDF va directo a WhatsApp) o Imprimir. En el plan gratuito el PDF lleva marca de agua."],
    ["Abra Meu Perfil e preencha o nome, o contato e a chave Pix (com o tipo da chave). Assim o PDF ganha um QR Code Pix com o valor certo. O logotipo aparece no PDF no plano PRO.", "Open My Profile and fill in your name, contact and Pix key (with the key type). Then the PDF gets a Pix QR Code with the right amount. The logo appears on the PDF with the PRO plan.", "Abre Mi Perfil y completa el nombre, el contacto y la clave Pix (con el tipo de clave). Así el PDF incluye un código QR Pix con el valor correcto. El logotipo aparece en el PDF con el plan PRO."],
    ["Na aba Modelos, salve textos prontos de escopo. Ao criar uma proposta, escolha o modelo em Carregar Modelo e o texto entra sozinho.", "On the Templates tab, save ready-made scope texts. When creating a proposal, pick the template under Load Template and the text is filled in automatically.", "En la pestaña Plantillas, guarda textos de alcance listos. Al crear una propuesta, elige la plantilla en Cargar Plantilla y el texto se completa solo."],
    ["Central de ajuda", "Help center", "Centro de ayuda"],
["Como podemos ajudar?", "How can we help?", "¿Cómo podemos ayudarte?"],
["Ajuda", "Help", "Ayuda"],
["Dúvidas? Veja as respostas rápidas aqui.", "Questions? See quick answers here.", "¿Dudas? Mira las respuestas rápidas aquí."],
["Crie propostas profissionais em minutos", "Create professional proposals in minutes", "Crea propuestas profesionales en minutos"],
    ["Oi! Eu sou o Propo", "Hi! I'm Propo", "¡Hola! Soy Propo"],
["Como posso ajudar?", "How can I help?", "¿Cómo puedo ayudarte?"],
["Abrir ajuda", "Open help", "Abrir ayuda"],
["Precisa de ajuda? Clique em mim!", "Need help? Click me!", "¿Necesitas ayuda? ¡Haz clic en mí!"],
["Voltar", "Back", "Volver"],
["Tudo pronto! Vamos fechar negócios?", "All set! Ready to close some deals?", "¡Todo listo! ¿Cerramos negocios?"],
["Como criar uma proposta?", "How do I create a proposal?", "¿Cómo crear una propuesta?"],
["Na aba Propostas, preencha o cliente, o título, o valor, a validade e o escopo. Depois clique em Cadastrar e Gerar Proposta.", "On the Proposals tab, fill in the client, title, amount, validity and scope. Then click Register & Create Proposal.", "En la pestaña Propuestas, completa el cliente, el título, el valor, la validez y el alcance. Luego haz clic en Registrar y Generar Propuesta."],
["Ir para Propostas", "Go to Proposals", "Ir a Propuestas"],
["Como baixar o PDF?", "How do I download the PDF?", "¿Cómo descargar el PDF?"],
["Na lista de propostas, clique em Baixar PDF. No plano gratuito o PDF leva marca d'água. No PRO ele sai com o seu logotipo e sem marca d'água.", "In the proposals list, click Download PDF. On the free plan the PDF has a watermark. On PRO it comes with your logo and no watermark.", "En la lista de propuestas, haz clic en Descargar PDF. En el plan gratuito el PDF lleva marca de agua. En PRO sale con tu logotipo y sin marca de agua."],
["Como colocar meu logotipo e minha chave Pix no PDF?", "How do I add my logo and Pix key to the PDF?", "¿Cómo poner mi logotipo y mi clave Pix en el PDF?"],
["Abra Meu Perfil e preencha o nome comercial, o CPF ou CNPJ, o telefone e a chave Pix. O logotipo aparece no PDF no plano PRO.", "Open My Profile and fill in your business name, tax ID, phone and Pix key. The logo appears on the PDF with the PRO plan.", "Abre Mi Perfil y completa el nombre comercial, el ID fiscal, el teléfono y la clave Pix. El logotipo aparece en el PDF con el plan PRO."],
["Ir para Meu Perfil", "Go to My Profile", "Ir a Mi Perfil"],
["Como assinar com o gov.br?", "How do I sign with gov.br?", "¿Cómo firmar con gov.br?"],
["Baixe o PDF e abra o Assinador gov.br. Entre com a sua conta gov.br (nível Prata ou Ouro), envie o PDF e baixe o arquivo já assinado. Cada proposta também tem o botão Assinar com gov.br.", "Download the PDF and open the gov.br Signer. Sign in with your gov.br account (Silver or Gold level), upload the PDF and download the signed file. Each proposal also has a Sign with gov.br button.", "Descarga el PDF y abre el Firmador gov.br. Inicia sesión con tu cuenta gov.br (nivel Plata u Oro), sube el PDF y descarga el archivo ya firmado. Cada propuesta también tiene el botón Firmar con gov.br."],
["O que muda no plano PRO?", "What changes with the PRO plan?", "¿Qué cambia con el plan PRO?"],
["O PRO tem propostas e clientes ilimitados, logotipo no PDF e sem marca d'água. Custa R$ 29,90 por 30 dias ou R$ 239,00 por 365 dias, pagos por Pix, sem renovação automática.", "PRO has unlimited proposals and clients, your logo on the PDF and no watermark. It costs R$ 29.90 for 30 days or R$ 239.00 for 365 days, paid by Pix, with no automatic renewal.", "PRO tiene propuestas y clientes ilimitados, tu logotipo en el PDF y sin marca de agua. Cuesta R$ 29,90 por 30 días o R$ 239,00 por 365 días, pagado por Pix, sin renovación automática."],
["Ver planos", "See plans", "Ver planes"],
["Paguei o Pix. E agora?", "I paid by Pix. What now?", "Pagué por Pix. ¿Y ahora?"],
["Depois de pagar, clique em Já realizei o pagamento via Pix. Isso abre o WhatsApp com o aviso. O plano é liberado em até 1 dia útil. Depois, atualize a página.", "After paying, click I have made the payment via Pix. This opens WhatsApp with the notice. The plan is activated within 1 business day. Then refresh the page.", "Después de pagar, haz clic en Ya realicé el pago vía Pix. Se abre WhatsApp con el aviso. El plan se activa en hasta 1 día hábil. Después, actualiza la página."],
["Como usar modelos de escopo?", "How do I use scope templates?", "¿Cómo usar plantillas de alcance?"],
["Na aba Modelos, salve textos prontos de escopo. Ao criar uma proposta, escolha o modelo em Carregar Modelo e o texto entra sozinho.", "On the Templates tab, save ready-made scope texts. When creating a proposal, pick the template under Load Template and the text is filled in automatically.", "En la pestaña Plantillas, guarda textos de alcance listos. Al crear una propuesta, elige la plantilla en Cargar Plantilla y el texto se completa solo."],
["Ir para Modelos", "Go to Templates", "Ir a Plantillas"],
["Falar com o suporte", "Talk to support", "Hablar con soporte"],
["Não achou o que procurava? Fale com a gente pelo WhatsApp. Respondemos o quanto antes.", "Didn't find what you were looking for? Talk to us on WhatsApp. We reply as soon as possible.", "¿No encontraste lo que buscabas? Escríbenos por WhatsApp. Respondemos lo antes posible."],
["Abrir WhatsApp", "Open WhatsApp", "Abrir WhatsApp"],
    ["Oi! Eu sou o Propo. Vamos criar propostas que fecham negócio?", "Hi! I'm Propo. Ready to create proposals that close deals?", "¡Hola! Soy Propo. ¿Creamos propuestas que cierran negocios?"],
["Digite o seu e-mail para começar.", "Type your email to get started.", "Escribe tu correo electrónico para empezar."],
["Não estou olhando a sua senha, juro!", "I'm not looking at your password, I promise!", "¡No estoy mirando tu contraseña, lo prometo!"],
["Criar a conta é rápido. Você começa no plano gratuito!", "Creating an account is quick. You start on the free plan!", "Crear la cuenta es rápido. ¡Empiezas con el plan gratuito!"],
["Ops! Confira os dados e tente de novo.", "Oops! Check your details and try again.", "¡Ups! Revisa tus datos e inténtalo de nuevo."],
["Tudo certo! Bem-vindo!", "All set! Welcome!", "¡Todo listo! ¡Bienvenido!"],
    ["Usamos apenas o armazenamento essencial do seu navegador (login, idioma e tema). Não usamos cookies de publicidade nem de rastreamento.", "We only use essential storage in your browser (login, language and theme). We do not use advertising or tracking cookies.", "Solo usamos el almacenamiento esencial de tu navegador (inicio de sesión, idioma y tema). No usamos cookies de publicidad ni de seguimiento."],
["Saiba mais na", "Learn more in the", "Más información en la"],
["Política de Privacidade", "Privacy Policy", "Política de Privacidad"],
["Termos de Uso", "Terms of Use", "Términos de Uso"],
["Entendi", "Got it", "Entendido"],
["Li e aceito os", "I have read and accept the", "He leído y acepto los"],
["e a", "and the", "y la"],
["Para criar a conta, aceite os Termos de Uso e a Política de Privacidade.", "To create your account, accept the Terms of Use and the Privacy Policy.", "Para crear la cuenta, acepta los Términos de Uso y la Política de Privacidad."],
["Resumo da contratação:", "Summary of your purchase:", "Resumen de la contratación:"],
["acesso PRO por 30 dias (mensal) ou 365 dias (anual), sem renovação automática, liberado manualmente após a confirmação do Pix.", "PRO access for 30 days (monthly) or 365 days (annual), with no automatic renewal, activated manually after the Pix payment is confirmed.", "acceso PRO por 30 días (mensual) o 365 días (anual), sin renovación automática, activado manualmente tras la confirmación del Pix."],
["Você pode desistir em até 7 dias, com reembolso integral. Veja os", "You can withdraw within 7 days with a full refund. See the", "Puedes desistir en un plazo de 7 días, con reembolso íntegro. Consulta los"],
["Atualizamos nossos Termos", "We have updated our Terms", "Hemos actualizado nuestros Términos"],
["Para continuar usando o PropostaPro, leia e aceite os Termos de Uso e a Política de Privacidade.", "To keep using PropostaPro, please read and accept the Terms of Use and the Privacy Policy.", "Para seguir usando PropostaPro, lee y acepta los Términos de Uso y la Política de Privacidad."],
["Aceitar e continuar", "Accept and continue", "Aceptar y continuar"],
["Marque a caixinha para continuar.", "Check the box to continue.", "Marca la casilla para continuar."],
["Não foi possível salvar o seu aceite. Tente novamente.", "We could not save your acceptance. Please try again.", "No se pudo guardar tu aceptación. Inténtalo de nuevo."],
        ["Quantidade", "Quantity", "Cantidad"],
    ["Propostas por Status", "Proposals by Status", "Propuestas por Estado"],
    ["Esqueci minha senha", "Forgot my password", "Olvidé mi contraseña"],
    ["Digite seu e-mail acima para receber o link de redefinição de senha.", "Enter your email above to receive the password reset link.", "Escribe tu correo electrónico arriba para recibir el enlace de restablecimiento de contraseña."],
    ["Se este e-mail estiver cadastrado, enviamos um link para redefinir a senha. Verifique também o spam.", "If this email is registered, we have sent a link to reset your password. Please also check your spam folder.", "Si este correo electrónico está registrado, hemos enviado un enlace para restablecer la contraseña. Revisa también la carpeta de spam."],
    ["Não foi possível enviar o e-mail agora. Tente novamente mais tarde.", "We could not send the email right now. Please try again later.", "No fue posible enviar el correo electrónico ahora. Inténtalo de nuevo más tarde."],
    ["A senha deve ter pelo menos 8 caracteres.", "The password must be at least 8 characters long.", "La contraseña debe tener al menos 8 caracteres."],
    ["Criar nova senha", "Create new password", "Crear nueva contraseña"],
    ["Nova senha (mínimo 8 caracteres)", "New password (minimum 8 characters)", "Nueva contraseña (mínimo 8 caracteres)"],
    ["Salvar nova senha", "Save new password", "Guardar nueva contraseña"],
    ["Senha atualizada com sucesso!", "Password updated successfully!", "¡Contraseña actualizada con éxito!"],
    ["Crie uma conta gratuita para assinar um plano.", "Create a free account to subscribe to a plan.", "Crea una cuenta gratuita para suscribirte a un plan."],
    ["Aviso enviado! Assim que o pagamento for confirmado, o seu plano será liberado na conta com este e-mail. Depois, atualize a página.", "Notice sent! As soon as the payment is confirmed, your plan will be activated on the account with this email. Then, refresh the page.", "¡Aviso enviado! En cuanto se confirme el pago, tu plan se activará en la cuenta con este correo electrónico. Después, actualiza la página."],
    ["Fora do Brasil? Pague com cartão de crédito:", "Outside Brazil? Pay by credit card:", "¿Fuera de Brasil? Paga con tarjeta de crédito:"],
    ["Pagar com cartão (internacional)", "Pay by card (international)", "Pagar con tarjeta (internacional)"],
        ["Plano Gratuito (Limite: 3 Propostas)", "Free Plan (Limit: 3 Proposals)", "Plan Gratuito (Límite: 3 Propuestas)"],
    ["Você atingiu o limite de 3 propostas do plano gratuito. Assine o PRO para criar propostas ilimitadas.", "You have reached the free plan limit of 3 proposals. Subscribe to PRO to create unlimited proposals.", "Has alcanzado el límite de 3 propuestas del plan gratuito. Suscríbete al PRO para crear propuestas ilimitadas."],
    ["Você atingiu o limite de 5 clientes do plano gratuito. Assine o PRO para cadastrar clientes ilimitados.", "You have reached the free plan limit of 5 clients. Subscribe to PRO to register unlimited clients.", "Has alcanzado el límite de 5 clientes del plan gratuito. Suscríbete al PRO para registrar clientes ilimitados."],
    ["Erro ao salvar. Tente novamente.", "Could not save. Please try again.", "Error al guardar. Inténtalo de nuevo."],
    ["Erro ao carregar seus dados. Verifique sua conexão e atualize a página.", "Could not load your data. Check your connection and refresh the page.", "Error al cargar tus datos. Revisa tu conexión y actualiza la página."],
    ["Criado com PropostaPro", "Created with PropostaPro", "Creado con PropostaPro"],
    ["Proposta", "Proposal", "Propuesta"],
    ["Validade:", "Valid for:", "Válida por:"],
    ["dias", "days", "días"],
    ["✓ Até 5 Clientes cadastrados", "✓ Up to 5 registered Clients", "✓ Hasta 5 Clientes registrados"],
    ["Assinar com gov.br", "Sign with gov.br", "Firmar con gov.br"],
    ["Assinatura Eletrônica com gov.br", "Electronic Signature with gov.br", "Firma Electrónica con gov.br"],
    ["Assinatura eletrônica avançada do gov.br (Lei nº 14.063/2020), gratuita. Você precisa de uma conta gov.br nível Prata ou Ouro.", "Advanced electronic signature from gov.br (Brazilian Law No. 14,063/2020), free of charge. You need a gov.br account at the Silver or Gold level.", "Firma electrónica avanzada de gov.br (Ley brasileña n.º 14.063/2020), gratuita. Necesitas una cuenta gov.br de nivel Plata u Oro."],
    ["Baixe o PDF da proposta pelo botão Baixar PDF.", "Download the proposal PDF using the Download PDF button.", "Descarga el PDF de la propuesta con el botón Descargar PDF."],
    ["Abra o Assinador gov.br, entre com a sua conta e envie o PDF.", "Open the gov.br Signer, sign in with your account and upload the PDF.", "Abre el Firmador gov.br, inicia sesión con tu cuenta y sube el PDF."],
    ["Escolha onde a assinatura aparece, confirme com o código recebido e baixe o PDF já assinado.", "Choose where the signature appears, confirm with the code you receive and download the signed PDF.", "Elige dónde aparece la firma, confirma con el código recibido y descarga el PDF ya firmado."],
    ["Envie o PDF assinado ao seu cliente. Ele pode conferir a assinatura no Validador do ITI.", "Send the signed PDF to your client. They can check the signature in the ITI Validator.", "Envía el PDF firmado a tu cliente. Él puede comprobar la firma en el Validador del ITI."],
    ["Importante: o gov.br assina o seu lado. Se o seu cliente também quiser assinar, ele pode usar o mesmo Assinador no PDF que você enviar.", "Important: gov.br signs your side. If your client also wants to sign, they can use the same Signer on the PDF you send.", "Importante: gov.br firma tu parte. Si tu cliente también quiere firmar, puede usar el mismo Firmador en el PDF que le envíes."],
    ["Abrir Assinador gov.br", "Open gov.br Signer", "Abrir Firmador gov.br"],
    ["Validar documento assinado", "Validate a signed document", "Validar documento firmado"],
    // Título da página
    ["PropostaPro | Gestão Comercial & Emissão de Propostas", "PropostaPro | Sales Management & Proposal Issuing", "PropostaPro | Gestión Comercial y Emisión de Propuestas"],

    // Login
    ["Supabase Conectado", "Supabase Connected", "Supabase Conectado"],
    ["Acesse sua conta para gerenciar suas propostas comerciais", "Sign in to manage your commercial proposals", "Inicia sesión para gestionar tus propuestas comerciales"],
    ["E-mail", "Email", "Correo electrónico"],
    ["Senha", "Password", "Contraseña"],
    ["seu@email.com", "you@email.com", "tu@correo.com"],
    ["Exibir", "Show", "Mostrar"],
    ["Força da Senha:", "Password strength:", "Fuerza de la contraseña:"],
    ["Insira caracteres", "Start typing", "Escribe caracteres"],
    ["Fraca", "Weak", "Débil"],
    ["Média", "Medium", "Media"],
    ["Forte", "Strong", "Fuerte"],
    ["Entrar", "Sign In", "Entrar"],
    ["Criar Nova Conta", "Create New Account", "Crear Nueva Cuenta"],
    ["Já possui uma conta? Fazer Login", "Already have an account? Sign in", "¿Ya tienes una cuenta? Inicia sesión"],
    ["Registrar Minha Conta", "Register My Account", "Registrar Mi Cuenta"],
    ["Testar sem cadastro (Modo de Demonstração)", "Try without signing up (Demo Mode)", "Probar sin registro (Modo Demostración)"],

    // Topo e menu
    ["Sessão Ativa", "Active Session", "Sesión Activa"],
    ["Modo Demonstração (Limite: 3 Propostas)", "Demo Mode (Limit: 3 Proposals)", "Modo Demostración (Límite: 3 Propuestas)"],
    ["Plano PRO Ativo ⚡", "PRO Plan Active ⚡", "Plan PRO Activo ⚡"],
    ["Gestão Comercial & Fechamento de Vendas", "Sales Management & Deal Closing", "Gestión Comercial y Cierre de Ventas"],
    ["Propostas", "Proposals", "Propuestas"],
    ["Clientes", "Clients", "Clientes"],
    ["Relatórios", "Reports", "Informes"],
    ["Modelos", "Templates", "Plantillas"],
    ["Planos PRO", "PRO Plans", "Planes PRO"],
    ["Meu Perfil", "My Profile", "Mi Perfil"],
    ["Modo Escuro", "Dark Mode", "Modo Oscuro"],
    ["Modo Claro", "Light Mode", "Modo Claro"],
    ["Sair", "Sign Out", "Salir"],

    // Painel e propostas
    ["Vendas Fechadas", "Closed Deals", "Ventas Cerradas"],
    ["Em Negociação", "In Negotiation", "En Negociación"],
    ["Total Registrado", "Total Registered", "Total Registrado"],
    ["Taxa de Conversão", "Conversion Rate", "Tasa de Conversión"],
    ["Nova Proposta", "New Proposal", "Nueva Propuesta"],
    ["Cliente / Empresa", "Client / Company", "Cliente / Empresa"],
    ["Selecione ou digite o nome", "Select or type the name", "Selecciona o escribe el nombre"],
    ["Título do Projeto", "Project Title", "Título del Proyecto"],
    ["Ex: Portal Corporativo", "E.g.: Corporate Portal", "Ej.: Portal Corporativo"],
    ["Valor (R$)", "Amount (R$)", "Valor (R$)"],
    ["Validade (Dias)", "Validity (Days)", "Validez (Días)"],
    ["Escopo & Detalhes", "Scope & Details", "Alcance y Detalles"],
    ["Carregar Modelo...", "Load Template...", "Cargar Plantilla..."],
    ["- Layout responsivo", "- Responsive layout", "- Diseño responsivo"],
    ["- Integração com banco de dados", "- Database integration", "- Integración con base de datos"],
    ["Cadastrar e Gerar Proposta", "Register & Create Proposal", "Registrar y Generar Propuesta"],
    ["Buscar por cliente ou título...", "Search by client or title...", "Buscar por cliente o título..."],
    ["Todos os Status", "All Statuses", "Todos los Estados"],
    ["Aprovadas", "Approved", "Aprobadas"],
    ["Recusadas", "Declined", "Rechazadas"],
    ["Carregando propostas...", "Loading proposals...", "Cargando propuestas..."],
    ["Nenhuma proposta cadastrada.", "No proposals registered.", "Ninguna propuesta registrada."],
    ["Aprovada", "Approved", "Aprobada"],
    ["Recusada", "Declined", "Rechazada"],
    ["Aprovar", "Approve", "Aprobar"],
    ["Recusar", "Decline", "Rechazar"],
    ["Visualizar", "View", "Ver"],
    ["Editar", "Edit", "Editar"],
    ["Excluir", "Delete", "Eliminar"],
    ["Baixar PDF", "Download PDF", "Descargar PDF"],
    ["Cliente", "Client", "Cliente"],
    ["Sem Título", "Untitled", "Sin Título"],

    // Clientes
    ["Novo Cliente", "New Client", "Nuevo Cliente"],
    ["Nome / Empresa", "Name / Company", "Nombre / Empresa"],
    ["Ex: Tech Solutions Ltda", "E.g.: Tech Solutions Ltd", "Ej.: Tech Solutions Ltda"],
    ["E-mail de Contato", "Contact Email", "Correo de Contacto"],
    ["contato@empresa.com", "contact@company.com", "contacto@empresa.com"],
    ["Telefone / WhatsApp", "Phone / WhatsApp", "Teléfono / WhatsApp"],
    ["Salvar Cliente", "Save Client", "Guardar Cliente"],
    ["Sua Carteira de Clientes", "Your Client Portfolio", "Tu Cartera de Clientes"],
    ["Clientes cadastrados aparecem como sugestão automática ao criar novas propostas.", "Registered clients appear as automatic suggestions when creating new proposals.", "Los clientes registrados aparecen como sugerencia automática al crear nuevas propuestas."],
    ["Nenhum cliente cadastrado ainda.", "No clients registered yet.", "Ningún cliente registrado todavía."],
    ["Sem e-mail", "No email", "Sin correo"],
    ["Sem telefone", "No phone", "Sin teléfono"],

    // Relatórios
    ["Desempenho Comercial & Saúde Financeira", "Sales Performance & Financial Health", "Rendimiento Comercial y Salud Financiera"],
    ["Métricas atualizadas automaticamente com base em suas propostas registradas.", "Metrics updated automatically based on your registered proposals.", "Métricas actualizadas automáticamente según tus propuestas registradas."],
    ["Ticket Médio por Venda", "Average Ticket per Sale", "Ticket Medio por Venta"],
    ["Taxa de Conversão Real", "Actual Conversion Rate", "Tasa de Conversión Real"],
    ["Total Fechado em Vendas", "Total Closed Sales", "Total Cerrado en Ventas"],
    ["Volume de Vendas (Aprovadas vs Negociação)", "Sales Volume (Approved vs Negotiation)", "Volumen de Ventas (Aprobadas vs Negociación)"],

    // Modelos
    ["Novo Modelo de Escopo", "New Scope Template", "Nueva Plantilla de Alcance"],
    ["Título do Serviço / Pacote", "Service / Package Title", "Título del Servicio / Paquete"],
    ["Ex: Criação de E-commerce", "E.g.: E-commerce Development", "Ej.: Creación de E-commerce"],
    ["Texto Padrão do Escopo", "Default Scope Text", "Texto Estándar del Alcance"],
    ["- Layout Responsivo", "- Responsive Layout", "- Diseño Responsivo"],
    ["- Meios de Pagamento", "- Payment Methods", "- Medios de Pago"],
    ["- Treinamento", "- Training", "- Capacitación"],
    ["Salvar Modelo", "Save Template", "Guardar Plantilla"],
    ["Seus Modelos de Escopo", "Your Scope Templates", "Tus Plantillas de Alcance"],
    ["Modelos salvos aparecem como atalho rápido no momento de criar propostas.", "Saved templates appear as a quick shortcut when creating proposals.", "Las plantillas guardadas aparecen como atajo rápido al crear propuestas."],
    ["Nenhum modelo cadastrado.", "No templates registered.", "Ninguna plantilla registrada."],
    ["Website Institucional", "Corporate Website", "Sitio Web Institucional"],
    ["Gestão de Redes Sociais", "Social Media Management", "Gestión de Redes Sociales"],
    ["- Design Responsivo", "- Responsive Design", "- Diseño Responsivo"],
    ["- Painel Administrativo", "- Admin Dashboard", "- Panel Administrativo"],
    ["- Otimização SEO", "- SEO Optimization", "- Optimización SEO"],
    ["- Formulário de Contato", "- Contact Form", "- Formulario de Contacto"],
    ["- 12 Posts Mensais", "- 12 Monthly Posts", "- 12 Publicaciones Mensuales"],
    ["- Design de Criativos", "- Creative Design", "- Diseño de Creativos"],
    ["- Relatório de Métrica Mensal", "- Monthly Metrics Report", "- Informe Mensual de Métricas"],
    ["- Gestão de Tráfego Pago", "- Paid Traffic Management", "- Gestión de Tráfico de Pago"],

    // Planos
    ["Monetização & Upgrade", "Monetization & Upgrade", "Monetización y Mejora"],
    ["Escolha o plano ideal para alavancar seu negócio", "Choose the ideal plan to grow your business", "Elige el plan ideal para impulsar tu negocio"],
    ["Crie propostas ilimitadas, remova marcas d'água e passe autoridade total para seus clientes.", "Create unlimited proposals, remove watermarks and show complete authority to your clients.", "Crea propuestas ilimitadas, elimina marcas de agua y transmite total autoridad a tus clientes."],
    ["Demonstração", "Demo", "Demostración"],
    ["Gratuito", "Free", "Gratuito"],
    ["/ sempre", "/ forever", "/ siempre"],
    ["✓ Até 3 Propostas salvas", "✓ Up to 3 saved Proposals", "✓ Hasta 3 Propuestas guardadas"],
    ["✓ Download de PDF básico", "✓ Basic PDF download", "✓ Descarga de PDF básico"],
    ["✕ Marca d'água no PDF", "✕ Watermark on PDF", "✕ Marca de agua en el PDF"],
    ["Plano Atual", "Current Plan", "Plan Actual"],
    ["Mais Popular", "Most Popular", "Más Popular"],
    ["Profissional", "Professional", "Profesional"],
    ["Plano PRO", "PRO Plan", "Plan PRO"],
    ["/ mês", "/ month", "/ mes"],
    ["✓ Propostas Ilimitadas", "✓ Unlimited Proposals", "✓ Propuestas Ilimitadas"],
    ["✓ Logotipo da sua Empresa no PDF", "✓ Your Company Logo on the PDF", "✓ Logotipo de tu Empresa en el PDF"],
    ["✓ Sem marca d'água no documento", "✓ No watermark on the document", "✓ Sin marca de agua en el documento"],
    ["✓ Cadastro Ilimitado de Clientes", "✓ Unlimited Client Registration", "✓ Registro Ilimitado de Clientes"],
    ["Assinar Agora via Pix", "Subscribe Now via Pix", "Suscribirse Ahora vía Pix"],
    ["Anual / Equipes", "Annual / Teams", "Anual / Equipos"],
    ["Anual PRO", "Annual PRO", "PRO Anual"],
    ["Plano Anual PRO", "Annual PRO Plan", "Plan PRO Anual"],
    ["/ ano", "/ year", "/ año"],
    ["✓ Todos os benefícios do Plano PRO", "✓ All PRO Plan benefits", "✓ Todos los beneficios del Plan PRO"],
    ["✓ 2 Meses Grátis em relação ao mensal", "✓ 2 Months Free compared to monthly", "✓ 2 Meses Gratis respecto al mensual"],
    ["✓ Suporte Prioritário no WhatsApp", "✓ Priority Support on WhatsApp", "✓ Soporte Prioritario por WhatsApp"],
    ["Assinar Plano Anual", "Subscribe to Annual Plan", "Suscribirse al Plan Anual"],

    // Perfil
    ["Perfil Comercial", "Business Profile", "Perfil Comercial"],
    ["Estes dados e o logotipo serão incluídos nas suas propostas e arquivos PDF.", "This information and your logo will be included in your proposals and PDF files.", "Estos datos y el logotipo se incluirán en tus propuestas y archivos PDF."],
    ["Sem Logo", "No Logo", "Sin Logo"],
    ["Logótipo da Empresa", "Company Logo", "Logotipo de la Empresa"],
    ["Nome Comercial / Razão Social", "Business Name / Legal Name", "Nombre Comercial / Razón Social"],
    ["CNPJ / CPF", "Tax ID (CNPJ / CPF)", "ID Fiscal (CNPJ / CPF)"],
    ["Chave Pix para Pagamento", "Pix Key for Payment", "Clave Pix para Pago"],
    ["Salvar Alterações", "Save Changes", "Guardar Cambios"],

    // Pagamento
    ["Pagamento Instantâneo via PIX", "Instant Payment via PIX", "Pago Instantáneo vía PIX"],
    ["Gerando QR Code...", "Generating QR Code...", "Generando código QR..."],
    ["Abra o app do seu banco e escaneie a imagem acima ou use a chave Pix:", "Open your bank app and scan the image above or use the Pix key:", "Abre la app de tu banco y escanea la imagen de arriba o usa la clave Pix:"],
    ["Pix Copia e Cola", "Pix Copy and Paste", "Pix Copia y Pega"],
    ["Copiar Código", "Copy Code", "Copiar Código"],
    ["✅ Copiado!", "✅ Copied!", "✅ ¡Copiado!"],
    ["Já realizei o pagamento via Pix", "I have made the payment via Pix", "Ya realicé el pago vía Pix"],

    // Janelas
    ["Editar Proposta", "Edit Proposal", "Editar Propuesta"],
    ["Pré-visualização da Proposta", "Proposal Preview", "Vista Previa de la Propuesta"],
    ["Fechar", "Close", "Cerrar"],

    // Documento PDF
    ["PROPOSTA COMERCIAL", "COMMERCIAL PROPOSAL", "PROPUESTA COMERCIAL"],
    ["CLIENTE / CONTRATANTE", "CLIENT / CONTRACTING PARTY", "CLIENTE / CONTRATANTE"],
    ["PROJETO", "PROJECT", "PROYECTO"],
    ["1. ESCOPO DOS SERVIÇOS", "1. SCOPE OF SERVICES", "1. ALCANCE DE LOS SERVICIOS"],
    ["Escopo a definir.", "Scope to be defined.", "Alcance por definir."],
    ["2. INVESTIMENTO", "2. INVESTMENT", "2. INVERSIÓN"],
    ["PAGAMENTO VIA PIX", "PAYMENT VIA PIX", "PAGO VÍA PIX"],
    ["Prestador de Serviços", "Service Provider", "Prestador de Servicios"],
    ["Não informado", "Not provided", "No informado"],

    // Mensagens (alert / confirm)
    ["Perfil comercial salvo com sucesso!", "Business profile saved successfully!", "¡Perfil comercial guardado con éxito!"],
    ["Deseja excluir esta proposta?", "Do you want to delete this proposal?", "¿Deseas eliminar esta propuesta?"],
    ["Cliente cadastrado com sucesso!", "Client registered successfully!", "¡Cliente registrado con éxito!"],
    ["Deseja excluir este cliente?", "Do you want to delete this client?", "¿Deseas eliminar este cliente?"],
    ["Modelo salvo com sucesso!", "Template saved successfully!", "¡Plantilla guardada con éxito!"],
    ["Pagamento confirmado com sucesso! Recursos do Plano PRO e emissão ilimitada liberados.", "Payment confirmed! PRO Plan features and unlimited proposals unlocked.", "¡Pago confirmado! Funciones del Plan PRO y emisión ilimitada desbloqueadas."],
    ["Valor do plano inválido.", "Invalid plan amount.", "Valor del plan inválido."],
    ["Não foi possível copiar. Selecione o código e copie manualmente.", "Could not copy. Select the code and copy it manually.", "No se pudo copiar. Selecciona el código y cópialo manualmente."],
    ["E-mail ainda não confirmado. Verifique sua caixa de entrada ou spam.", "Email not confirmed yet. Check your inbox or spam folder.", "Correo aún no confirmado. Revisa tu bandeja de entrada o spam."],
    ["Conta registrada! Verifique seu e-mail para confirmar.", "Account registered! Check your email to confirm.", "¡Cuenta registrada! Revisa tu correo para confirmar."],
    ["Erro ao conectar.", "Connection error.", "Error de conexión."]
  ];

  var DICT = new Map();
  LISTA.forEach(function (l) { DICT.set(l[0], { en: l[1], es: l[2] }); });

  // Erros em inglês que o Supabase devolve (traduzidos para qualquer idioma, inclusive português)
  var ERROS = [
    { re: /invalid login credentials/i, pt: 'E-mail ou senha incorretos.', en: 'Incorrect email or password.', es: 'Correo o contraseña incorrectos.' },
    { re: /user already registered/i, pt: 'Este e-mail já está cadastrado.', en: 'This email is already registered.', es: 'Este correo ya está registrado.' },
    { re: /password should be at least (\d+)/i, pt: 'A senha deve ter pelo menos $1 caracteres.', en: 'Password must be at least $1 characters.', es: 'La contraseña debe tener al menos $1 caracteres.' },
    { re: /unable to validate email address|invalid format/i, pt: 'Formato de e-mail inválido.', en: 'Invalid email format.', es: 'Formato de correo inválido.' },
    { re: /rate limit|too many requests/i, pt: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.', en: 'Too many attempts. Wait a few minutes and try again.', es: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' },
    { re: /failed to fetch|network ?error/i, pt: 'Falha de conexão. Verifique sua internet.', en: 'Connection failed. Check your internet.', es: 'Fallo de conexión. Revisa tu internet.' }
  ];

  // Textos que misturam palavras fixas com dados (nomes, datas, números)
  var PADROES = [
    { re: /^Assinar (.+)$/, fn: function (m, l, tm) { return ({ en: 'Subscribe to ', es: 'Suscribirse a ' })[l] + tm(m[1]); } },
    { re: /^Data: (\d{2})\/(\d{2})\/(\d{4})$/, fn: function (m, l) { return ({ en: 'Date: ', es: 'Fecha: ' })[l] + new Date(+m[3], +m[2] - 1, +m[1]).toLocaleDateString(LOCALES[l]); } },
    { re: /^CNPJ\/CPF: (.*)$/, fn: function (m, l, tm) { return ({ en: 'Tax ID: ', es: 'ID fiscal: ' })[l] + tm(m[1]); } },
    { re: /^Tel: (.*)$/, fn: function (m, l, tm) { return ({ en: 'Phone: ', es: 'Tel: ' })[l] + tm(m[1]); } },
    { re: /^Chave: (.*)$/, fn: function (m, l, tm) { return ({ en: 'Key: ', es: 'Clave: ' })[l] + tm(m[1]); } },
    { re: /^Aceito por: (.*)$/, fn: function (m, l, tm) { return ({ en: 'Accepted by: ', es: 'Aceptado por: ' })[l] + tm(m[1]); } },
    { re: /^(.*) • (.*)$/, fn: function (m, l, tm) { return tm(m[1]) + ' • ' + tm(m[2]); } },
    { re: /^Limite de (\d+) propostas atingido no modo de demonstração\. Crie uma conta para continuar\.$/, fn: function (m, l) {
        return l === 'en'
          ? 'Limit of ' + m[1] + ' proposals reached in demo mode. Create an account to continue.'
          : 'Límite de ' + m[1] + ' propuestas alcanzado en el modo demostración. Crea una cuenta para continuar.';
      } }
  ];

  /* ======================= MOTOR DE TRADUÇÃO ======================= */
  function traduzirMiolo(miolo, lang) {
    var i, m;
    for (i = 0; i < ERROS.length; i++) {
      m = miolo.match(ERROS[i].re);
      if (m) return ERROS[i][lang].replace('$1', m[1] || '');
    }
    if (lang === 'pt') return miolo;

    var d = DICT.get(miolo.replace(/\s+/g, ' '));
    if (d) return d[lang];

    var tm = function (s) { return traduzirMiolo(s, lang); };
    for (i = 0; i < PADROES.length; i++) {
      m = miolo.match(PADROES[i].re);
      if (m) return PADROES[i].fn(m, lang, tm);
    }

    if (miolo.indexOf('\n') !== -1) {
      return miolo.split('\n').map(function (linha) {
        var p = linha.match(/^(\s*)([\s\S]*?)(\s*)$/);
        return p[2] ? p[1] + traduzirMiolo(p[2], lang) + p[3] : linha;
      }).join('\n');
    }
    return miolo;
  }

  function traduzirTexto(str, lang) {
    if (typeof str !== 'string' || !str) return str;
    var p = str.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!p[2]) return str;
    var novo = traduzirMiolo(p[2], lang);
    return novo === p[2] ? str : p[1] + novo + p[3];
  }

  function traduzirNo(no, lang) {
    var pai = no.parentNode;
    if (!pai || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(pai.nodeName)) return;
    // O documento da proposta já é montado no idioma certo e traz dados do cliente: não mexe nele
    if (pai.closest && pai.closest('[translate="no"]')) return;
    var orig = originais.has(no) ? originais.get(no) : no.nodeValue;
    var novo = traduzirTexto(orig, lang);
    if (novo !== orig) originais.set(no, orig);
    if (no.nodeValue !== novo) no.nodeValue = novo;
  }

  function traduzirAtributos(el, lang) {
    ['placeholder', 'title', 'aria-label'].forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      el.__i18n = el.__i18n || {};
      var orig = (a in el.__i18n) ? el.__i18n[a] : el.getAttribute(a);
      var novo = traduzirTexto(orig, lang);
      if (novo !== orig) el.__i18n[a] = orig;
      el.setAttribute(a, novo);
    });
  }

  function traduzirArvore(raiz, lang) {
    if (!raiz) return;
    if (raiz.nodeType === 3) { traduzirNo(raiz, lang); return; }
    if (raiz.nodeType !== 1) return;
    traduzirAtributos(raiz, lang);
    var andador = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null);
    var nos = [];
    while (andador.nextNode()) nos.push(andador.currentNode);
    nos.forEach(function (n) { traduzirNo(n, lang); });
    raiz.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function (el) { traduzirAtributos(el, lang); });
  }

  /* ======================= GRÁFICO, MOEDA E AJUSTES ======================= */
  var TEXTO_GRAFICO = {
    pt: { rotulos: ['Aprovadas', 'Em Negociação', 'Recusadas'], volume: 'Volume em R$' },
    en: { rotulos: ['Approved', 'In Negotiation', 'Declined'], volume: 'Volume in R$' },
    es: { rotulos: ['Aprobadas', 'En Negociación', 'Rechazadas'], volume: 'Volumen en R$' }
  };

  function traduzirGrafico() {
    try {
      if (typeof meuGraficoFaturamento === 'undefined' || !meuGraficoFaturamento) return;
      var t = TEXTO_GRAFICO[idiomaApp];
      meuGraficoFaturamento.data.labels = t.rotulos;
      meuGraficoFaturamento.data.datasets[0].label = t.volume;
      meuGraficoFaturamento.update();
    } catch (e) { /* ignora */ }
  }

  // Moeda no formato do idioma (o valor continua em reais)
  window.formatarMoeda = function (v) {
    return (parseFloat(v) || 0).toLocaleString(LOCALES[idiomaApp], { style: 'currency', currency: 'BRL' });
  };

  function envolver(nome, depois) {
    var orig = window[nome];
    if (typeof orig !== 'function') return;
    window[nome] = function () {
      var r = orig.apply(this, arguments);
      depois.apply(this, arguments);
      return r;
    };
  }

  // PDF e pré-visualização já saem traduzidos
  var origDoc = window.criarTemplateDocumento;
  if (typeof origDoc === 'function') {
    window.criarTemplateDocumento = function (p) {
      var el = origDoc(p);
      traduzirArvore(el, idiomaApp);
      return el;
    };
  }

  envolver('renderizarGrafico', traduzirGrafico);

  envolver('inserirTemplateNoEscopo', function () {
    var campo = document.getElementById('ed_escopo');
    if (campo && campo.value) campo.value = traduzirTexto(campo.value, idiomaApp);
  });

  // Alertas e confirmações traduzidos automaticamente
  var alertOriginal = window.alert.bind(window);
  var confirmOriginal = window.confirm.bind(window);
  window.alert = function (msg) { return alertOriginal(traduzirTexto(String(msg), idiomaApp)); };
  window.confirm = function (msg) { return confirmOriginal(traduzirTexto(String(msg), idiomaApp)); };

  // Alternar entre Entrar e Criar Conta (corrigido)
  window.alternarModoAuth = function () {
    modoCadastro = !modoCadastro;
    var painel = document.getElementById('painelForcaSenha');
    if (painel) painel.classList.toggle('hidden', !modoCadastro);
    document.getElementById('txtBtnEntrar').innerText = modoCadastro ? 'Registrar Minha Conta' : 'Entrar';
    document.getElementById('txtBtnCriarConta').innerText = modoCadastro ? 'Já possui uma conta? Fazer Login' : 'Criar Nova Conta';
    if (typeof ocultarFeedback === 'function') ocultarFeedback();
  };

  function atualizarDependentes() {
    try {
      if (typeof usuarioAtual !== 'undefined' && usuarioAtual) {
        atualizarDashboard(propostasGuardadas);
        filtrarPropostas();
        if (typeof meuGraficoFaturamento !== 'undefined' && meuGraficoFaturamento) carregarRelatorios();
      }
    } catch (e) { /* ignora */ }
  }

  /* ======================= TROCA DE IDIOMA ======================= */
  window.mudarIdioma = function (lang) {
    if (lang !== 'pt' && lang !== 'en' && lang !== 'es') lang = 'pt';
    idiomaApp = lang;
    document.documentElement.lang = LOCALES[lang];
    document.title = traduzirTexto(tituloOriginal, lang);
    traduzirArvore(document.body, lang);
    ['selectIdioma', 'selectIdiomaTopo', 'selectIdiomaCelular'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) s.value = lang;
    });
    try { localStorage.setItem(CHAVE_IDIOMA, lang); } catch (e) { /* ignora */ }
    atualizarDependentes();
  };

  window.traduzirTexto = function (txt) { return traduzirTexto(txt, idiomaApp); };

  function idiomaInicial() {
    var salvo = null;
    try { salvo = localStorage.getItem(CHAVE_IDIOMA); } catch (e) { /* ignora */ }
    if (salvo === 'pt' || salvo === 'en' || salvo === 'es') return salvo;
    var nav = String(navigator.language || 'pt').toLowerCase();
    if (nav.indexOf('pt') === 0) return 'pt';
    if (nav.indexOf('es') === 0) return 'es';
    return 'en';
  }

  function iniciar() {
    // Tudo que o sistema criar depois (cartões, listas, mensagens) é traduzido na hora
    new MutationObserver(function (mutacoes) {
      mutacoes.forEach(function (mu) {
        mu.addedNodes.forEach(function (n) { traduzirArvore(n, idiomaApp); });
      });
    }).observe(document.body, { childList: true, subtree: true });

    window.mudarIdioma(idiomaInicial());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();