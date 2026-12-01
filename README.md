# PropostaPro

**SaaS para pequenas empresas e autônomos criarem propostas comerciais em PDF e acompanharem suas vendas.**

🔗 **Acesse:** https://propostaspro.netlify.app

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat&logo=netlify&logoColor=white)

## O problema

Quem vende serviço costuma montar proposta no Word, perder o controle de quem respondeu e não saber quanto realmente fechou no mês. O PropostaPro junta tudo num lugar: cria a proposta, gera o PDF e mostra o resultado das vendas.

## Funcionalidades

- **Conta de usuário:** cadastro, login, recuperação de senha e confirmação de e-mail (Supabase Auth)
- **Propostas:** criação com cliente, valor, validade e escopo; geração de PDF; status *Em negociação*, *Aprovada* e *Recusada*
- **Clientes:** carteira de clientes que vira sugestão automática ao criar uma proposta
- **Modelos de escopo:** textos padrão reutilizáveis para cada tipo de serviço
- **Relatórios:** taxa de conversão, ticket médio, total fechado e gráfico de propostas por status
- **Planos:** Gratuito (com marca d'água) e PRO, com pagamento via Pix e QR Code gerado no próprio sistema
- **Experiência:** interface em português, inglês e espanhol; modo claro e escuro; tutorial e assistente de dúvidas

## Tecnologias

| Camada | Ferramenta |
| --- | --- |
| Interface | HTML, Tailwind CSS, JavaScript |
| Autenticação e banco de dados | Supabase (Auth + PostgreSQL) |
| Hospedagem | Netlify |
| Desenvolvimento | Git/GitHub, apoio de IA |

## Estrutura do código

~~~
index.html        # telas do sistema
css/app.css       # estilos
js/auth.js        # login, cadastro e sessão (Supabase)
js/app.js         # propostas, perfil e navegação
js/documento.js   # montagem do documento e do PDF da proposta
js/clientes.js    # carteira de clientes
js/relatorios.js  # métricas e gráficos
js/templates.js   # modelos de escopo
js/planos.js      # planos Gratuito e PRO
js/qrcode.js      # QR Code do Pix
js/idiomas.js     # traduções PT, EN e ES
js/tema.js        # modo claro e escuro
js/legal.js       # termos e avisos
js/animacao.js    # tutorial e assistente
~~~

## Como rodar

1. Clone o repositório.
2. Abra o index.html no navegador (ou publique a pasta na Netlify).
3. Para usar o seu próprio banco, troque a URL e a chave pública (anon) do Supabase em js/auth.js.

## Próximos passos

- [ ] Confirmação automática de pagamento do plano PRO
- [ ] Envio da proposta por e-mail direto do sistema
- [ ] Testes automatizados

## Autor

**Vinicius Gabriel Lisboa Silva** · [LinkedIn](https://www.linkedin.com/in/viniciuslisboa-dev/) · [GitHub](https://github.com/viniciuslisboa-dev) · vinicius.lisboa.dev@gmail.com
