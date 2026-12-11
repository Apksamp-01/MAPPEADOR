# MAPPER X PRO — plano de implementação

## Objetivo e escopo da primeira entrega

Construir uma experiência Android em orientação horizontal para mappers SA-MP, com foco no fluxo que precisa funcionar de verdade no primeiro APK: criar um projeto, inserir objetos, selecionar e transformar objetos em um editor 3D isométrico interativo, organizar a cena, salvar automaticamente no dispositivo e exportar código Pawn compatível com `CreateObject` e `CreateDynamicObject`. A primeira biblioteca será embarcada e organizada por categorias, com IDs/modelos representativos e suporte estrutural para receber novos pacotes sem reescrever o editor.

A entrega inicial é offline-first. O estado do projeto é serializado em AsyncStorage e o código de exportação é gerado a partir da mesma fonte de verdade da cena. O editor usa uma projeção 3D isométrica leve em SVG, adequada a celulares Android e ao preview web do Expo, sem fingir que um botão funciona: cada ação visível altera a cena ou o projeto.

## Arquitetura e fluxo de implementação

- `app/(tabs)/index.tsx`: tela única do workspace landscape; controla o projeto ativo, seleção, histórico, navegação entre Editor, Biblioteca, Base Builder e Exportar.
- `components/mapper/SceneCanvas.tsx`: viewport isométrico SVG, grade, eixos, objetos com seleção, toque e arraste; transforma coordenadas SA-MP em pontos visuais.
- `components/mapper/InspectorPanel.tsx`: controles precisos para posição X/Y/Z, rotação RX/RY/RZ, escala, duplicar e excluir.
- `components/mapper/LibraryPanel.tsx`: busca, filtros, favoritos e inserção rápida por categoria.
- `components/mapper/BaseBuilderPanel.tsx`: kits prontos de muro, portão, guarita, estacionamento e recepção que inserem múltiplos objetos na cena.
- `components/mapper/ExportPanel.tsx`: geração legível de Pawn com agrupamento por categoria, alternância `CreateObject`/`CreateDynamicObject`, cópia e download no Web Preview.
- `lib/mapper/model.ts`: tipos, biblioteca inicial, projeção, histórico, serialização e exportador Pawn puros e testáveis.
- `lib/mapper/storage.ts`: persistência local do projeto e preferências.
- `assets/images/*`: branding MX em alto contraste para manter legibilidade no launcher e na tela de abertura.

O estado usa objetos imutáveis e um histórico limitado para desfazer/refazer. A seleção múltipla é suportada por toque com `Ctrl`/`Cmd` no Web Preview e por modo de seleção no painel; o editor sempre expõe a transformação do objeto ativo. A cena é renderizada com os eixos X/Y e altitude Z visível, oferecendo uma leitura espacial consistente enquanto o usuário ajusta valores reais de SA-MP.

## Design

### Alternativas consideradas

1. **Neon editorial de estúdio** — 0,06: mais contraste e personalidade, com superfícies quase pretas e acentos ciano/verde.
2. **Cyber grid premium** — 0,05: escolhido; cockpit de produção com painéis laterais, linhas de grade e acentos neon controlados.
3. **Industrial minimal** — 0,08: cinzas frios, laranja de alerta e menos ornamentação.

### Direção escolhida: Cyber grid premium

- **Design Movement:** cockpit de software profissional, inspirado em ferramentas CAD e interfaces de telemetria, mas com acabamento editorial premium.
- **Core Principles:** densidade informativa sem poluição; hierarquia por contraste; cada ação deixa um rastro visível na cena; precisão antes de decoração.
- **Color Philosophy:** fundo carvão azulado para reduzir fadiga no uso prolongado; verde-lima é a assinatura de confirmação e criação; ciano guia navegação e eixos; roxo aparece apenas em estados avançados para separar recursos profissionais.
- **Layout Paradigm:** viewport ampla no centro, rail compacto de ferramentas à esquerda, inspector vertical à direita e status strip inferior; a tela se organiza como estação de trabalho, não como lista centralizada.
- **Signature Elements:** barra de status com monograma MX e pulso neon; chips de coordenadas monoespaçados; objetos selecionados com halo em verde-lima e linhas de eixo pontilhadas.
- **Interaction Philosophy:** toque direto para selecionar/mover; painéis laterais para precisão; ações destrutivas sempre nomeadas e reversíveis via histórico.
- **Animation:** transições de 160–220 ms, microfeedback no botão pressionado e halo de seleção sem movimento contínuo excessivo; animações devem reforçar estado, não atrasar o trabalho.
- **Typography System:** Inter/ sistema sans para títulos e controles; fonte monoespaçada do sistema para IDs, coordenadas e Pawn. Títulos compactos em caixa alta com tracking leve; números sempre tabulares quando possível.
- **Brand Essence:** estação de produção para quem transforma mapas SA-MP em produto comercial; precisa, ousada, prática.
- **Brand Voice:** direta e técnica. Exemplos: “Construa com intenção.” e “Exportação pronta para integrar.”
- **Wordmark & Logo:** monograma MX formado por dois chevrons geométricos dentro de um quadrado arredondado, com um corte diagonal que sugere eixo e movimento; o wordmark acompanha em caixa alta.
- **Signature Brand Color:** `#C7FF3D` (lime vector), usado somente em estados ativos e CTAs primários.

## Restrições e evolução

O editor usa uma representação visual 3D leve e interativa compatível com Expo Web e React Native, evitando dependência nativa de um motor 3D que inviabilize o primeiro APK. A camada de modelo mantém o contrato dos objetos SA-MP (`modelId`, `x`, `y`, `z`, `rx`, `ry`, `rz`, `scale`, `category`) para que uma futura biblioteca de modelos e texturas possa ser adicionada por pacotes. Importação de modelos e renderização de malhas reais ficam como próxima etapa, mas a importação/exportação do projeto e a base de dados de objetos já terão pontos de extensão explícitos.

A orientação nativa é `landscape`, e o workspace usa `useWindowDimensions` para preservar o layout em telas Android de diferentes proporções. O APK é preparado pelo fluxo de build do Dashboard; o Sandbox valida TypeScript, testes de domínio e o preview web.

## Biblioteca visual 3D — extensão deste ciclo

A Biblioteca 3D virou um catálogo visual dentro do rail esquerdo, com cards individuais, miniatura/estado de disponibilidade, nome, model ID, categoria, favoritos, recentes, busca por nome ou ID, filtros de categoria e ordenação por nome/ID. Cada card tem ações independentes de visualizar e adicionar; a janela de viewer expõe ID, categoria, dimensões aproximadas, rotação e zoom e adiciona o item diretamente à cena.

A regra de integridade visual é explícita: `previewUri` só é exibido quando o manifesto do asset o fornece e marca o preview como disponível. Sem arquivo real validado, o card mostra “SEM PRÉVIA VALIDADA” e a janela explica que a malha correspondente ainda não foi instalada. Isso evita associar uma imagem aleatória ao model ID. O importador local aceita um objeto ou lista JSON com `modelId`, `name`, `category`, `description`, `footprint` e `previewUri` opcional; os manifests personalizados são persistidos em AsyncStorage e entram no mesmo fluxo de filtro, viewer e inserção.

A próxima etapa da biblioteca depende de um pacote real de modelos SA-MP (DFF/TXD ou renders derivados validados) para preencher miniaturas verdadeiras e alimentar um viewer de malha real. Não usar geração de imagem como substituto de correspondência de ID.

## Importação real do GTA3.IMG — ciclo atual

O editor exige um `gta3.img` antes de liberar a construção. A importação usa o seletor nativo de arquivo do Expo/Android, copia o arquivo para o armazenamento do aplicativo para preservar a referência, abre o arquivo com `FileHandle` e lê o cabeçalho/diretório IMG em blocos. O parser valida `VER1`/`VER2`, expõe progresso, tamanho, contagem e mensagens de arquivo corrompido ou incompatível sem carregar o arquivo inteiro como texto/base64.

O catálogo resultante é composto por entradas reais do diretório IMG. Arquivos `.dff` são reconhecidos como candidatos de malha e `.txd` como candidatos de textura; a associação de textura é feita pelo basename. O formato IMG não contém por si só uma tabela completa de IDs SA-MP: IDs somente são associados automaticamente quando o basename é numérico; nos demais casos o item permanece com “ID não identificado no IMG”, sem inventar um ID. A ausência de uma tabela IDE/OBJ externa também é informada ao usuário.

Nenhuma miniatura ou malha é marcada como disponível apenas por existir uma entrada no IMG. Enquanto o renderer DFF/TXD nativo não estiver instalado no build Android, a biblioteca mostra o estado técnico real — `DFF encontrado`, `TXD associado` ou `renderer não instalado` — e bloqueia a inserção desses itens, sem substituir o modelo por cubo ou imagem inventada. A próxima etapa de malha deve adicionar parser de geometria RenderWare, decodificador TXD e renderer GL nativo, com fallback explícito por asset incompatível.

## Mapa de San Andreas e origem do projeto

O workspace tem o modo `MAPA SA`, um seletor vetorial interativo do mundo de San Andreas com Los Santos, San Fierro, Las Venturas e localidades do interior. Os marcadores apontam para coordenadas de mundo SA-MP; o usuário pode tocar no mapa ou em uma localidade, confirmar a origem e voltar ao editor. `worldOrigin` e `worldLocation` ficam no projeto offline, aparecem no cabeçalho e são somados às coordenadas locais na exportação Pawn.
