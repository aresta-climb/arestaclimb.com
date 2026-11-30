# Landing Page Specification

## Purpose

Apresentar o Aresta Climb, o uso de croquis interativos offline e as formas de contribuição da comunidade de escalada.

## Requirements

### Requirement: Formas de contribuição
A página inicial DEVE oferecer três caminhos para contribuir por e-mail: indicar um pico, enviar ou corrigir um croqui e ajudar o projeto.

#### Scenario: Envio de uma contribuição
- **QUANDO** a pessoa escolhe uma das formas de contribuição
- **ENTÃO** o cliente de e-mail abre uma mensagem para o endereço de contato com o assunto e as perguntas correspondentes
- **E** a página orienta a preservar a autoria e evitar o envio de coordenadas sensíveis

### Requirement: Apresentação do aplicativo
A página inicial DEVE apresentar uma captura real do app e explicar como consultar croquis interativos, acessar informações de vias e setores e baixar conteúdo para consulta offline.

#### Scenario: Acesso ao aplicativo e aos croquis
- **QUANDO** a pessoa consulta a seção do aplicativo
- **ENTÃO** encontra links para o catálogo web, a App Store e o Google Play
- **E** pode abrir o QR Code do app com um controle acessível por teclado

### Requirement: Alternância de tema
A página inicial DEVE compartilhar a preferência de tema das demais páginas do site e respeitar a preferência do sistema quando ainda não houver escolha salva.

#### Scenario: Alteração de tema
- **QUANDO** a pessoa alterna o tema
- **ENTÃO** o site aplica o tema escolhido e persiste a preferência no armazenamento local

### Requirement: Menu móvel
A página inicial DEVE oferecer os mesmos destinos de navegação dentro da página nos menus móvel e desktop.

#### Scenario: Fechamento do menu móvel
- **QUANDO** a pessoa seleciona um destino, clica fora do menu ou pressiona Escape dentro do menu aberto
- **ENTÃO** o menu fecha
- **E** quando o fechamento ocorre por Escape, o foco volta ao controle do menu

### Requirement: Território e transparência
A página inicial DEVE apresentar um exemplo de documentação da história de um território e identificar o caráter proposto de modelos ainda em discussão.

#### Scenario: Consulta à proposta de participação
- **QUANDO** a pessoa expande os detalhes da seção de transparência
- **ENTÃO** a página descreve a proposta de participação pelas associações locais e informa que registro e repasses fazem parte da proposta

### Requirement: Acesso ao Editor e à comunidade
A página inicial DEVE ligar a contribuição em croquis à rota oficial do Editor e oferecer acesso à comunidade pelo destino oficial do WhatsApp.

#### Scenario: Acesso ao Editor ou ao WhatsApp
- **QUANDO** a pessoa escolhe conhecer o Editor ou entrar na comunidade
- **ENTÃO** é encaminhada para a rota correspondente em `/editor` ou `/comunidade`

### Requirement: Links institucionais e código aberto
O rodapé DEVE oferecer links para páginas legais, contato, Editor Beta, catálogo de croquis, organização no GitHub e repositórios do app e da base de croquis.

#### Scenario: Consulta ao rodapé
- **QUANDO** a pessoa consulta o rodapé
- **ENTÃO** encontra os links institucionais, os repositórios e suas licenças, além das referências editoriais hospedadas no Aresta Lab
