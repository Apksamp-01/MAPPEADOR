# MAPPER X PRO — resultados do ciclo inicial

## Entregue nesta versão

- [x] O aplicativo abre em orientação horizontal (`landscape`) e mantém uma estação de trabalho com viewport central, ferramentas laterais e inspector.
- [x] A viewport exibe grade, eixos X/Y e altitude Z em projeção isométrica; tocar em um objeto o seleciona e arrastar altera sua posição visual.
- [x] O usuário consegue alterar X, Y e Z, rotação RX/RY/RZ e escala do objeto selecionado por controles precisos, com atualização imediata da cena.
- [x] O usuário consegue adicionar, duplicar, remover, copiar/colar e selecionar objetos; o estado selecionado é visível.
- [x] Desfazer e refazer funcionam para alterações de cena, com histórico limitado.
- [x] A biblioteca inicial é organizada por categorias de SA-MP, permite busca por nome/ID, favoritos e inserção rápida na cena.
- [x] O modo BASE BUILDER insere kits editáveis de base Staff, unidade policial e hub comercial.
- [x] Cada item da biblioteca guarda model ID, nome, categoria, cor e footprint visual, deixando o contrato pronto para pacotes adicionais.
- [x] O projeto ativo é salvo automaticamente no armazenamento local do dispositivo e pode ser renomeado pelo cabeçalho.
- [x] A tela Exportar gera código Pawn legível com `CreateObject` ou `CreateDynamicObject`, model ID, X/Y/Z, RX/RY/RZ e separação por categoria.
- [x] A exportação oferece cópia, download `.pwn`/`.txt` no Preview Web e compartilhamento `.pwn`/`.txt` no Android.
- [x] A interface usa tema escuro premium, assinatura lime/ciano/roxo, monograma MX, status strip, chips de coordenadas e feedback visual consistente.
- [x] `pnpm check` passa, os testes do domínio e do starter passam (29 testes aprovados; 1 teste legado ignorado) e Metro/API estão saudáveis.

## Próximos incrementos necessários para o produto completo

- [ ] Implementar catálogo de modelos 3D e texturas importáveis compatíveis com os formatos/limitações do SA-MP, incluindo validação de pacotes personalizados.
- [ ] Evoluir a viewport isométrica para renderização de malhas/modelos reais, iluminação e câmera orbital com zoom/pan dedicados.
- [ ] Adicionar galeria com múltiplos projetos, abrir/duplicar/excluir/importar/exportar projeto completo e thumbnails de mapas.
- [ ] Adicionar alinhamento, distribuição, snap avançado, régua, camadas, pré-visualização de iluminação e seleção múltipla por área.
- [ ] Gerar o APK instalável no Dashboard e validar a experiência em um aparelho Android físico em landscape; o preview web não substitui essa validação nativa.


## Biblioteca 3D visual — este ciclo

- [x] A tela BIBLIOTECA 3D exibe cards individuais com estado de preview, nome, model ID, categoria, botão visualizar e botão adicionar ao mapa.
- [x] A biblioteca tem pesquisa por nome/ID, filtros por categorias do catálogo, favoritos, utilizados recentemente e alternância de ordenação por nome/ID.
- [x] O viewer abre com identificação, dimensões aproximadas, controle de rotação, zoom e adição direta ao projeto.
- [x] O importador local aceita manifesto JSON de objeto/lista, persiste assets personalizados offline e os disponibiliza no mesmo catálogo.
- [ ] Instalar e validar renders/miniaturas correspondentes aos IDs reais; quando não houver asset real, manter “pré-visualização indisponível” em vez de inventar imagem.
- [ ] Conectar formatos de modelo/textura SA-MP reais ao viewer 3D de malha, incluindo carregamento progressivo, cache e paginação para milhares de objetos.

## Importação obrigatória do GTA3.IMG

- [x] O editor bloqueia a construção quando nenhum `gta3.img` foi carregado e apresenta o botão destacado `IMPORTAR GTA3.IMG`.
- [x] O seletor nativo Android permite escolher o arquivo, que é copiado para o armazenamento interno do app; a referência é restaurada em acessos posteriores e pode ser substituída.
- [x] O carregador lê o IMG em blocos pelo `FileHandle`, valida `VER1`/`VER2`, suporta arquivos grandes, informa progresso e mostra erros de corrupção, incompatibilidade ou acesso.
- [x] O catálogo lista entradas reais `.dff` e `.txd`, associa texturas por basename e não inventa IDs: itens sem basename numérico exibem `ID não identificado no IMG`.
- [x] DFFs encontrados são marcados como entradas reais do GTA3.IMG, mas a Biblioteca bloqueia a inserção enquanto o renderer DFF/TXD não estiver instalado; nenhuma miniatura ou malha é fingida.
- [ ] Instalar o parser de geometria RenderWare DFF, decodificador TXD e renderer GL nativo no APK para que os objetos importados apareçam visualmente no editor e recebam thumbnails reais validados.

## Mapa de San Andreas

- [x] Adicionar o modo `MAPA SA` ao cabeçalho do editor, com mapa vetorial navegável, marcadores de Los Santos, San Fierro, Las Venturas e localidades do interior.
- [x] Permitir selecionar um local por marcador ou lista, mostrar coordenadas de mundo X/Y/Z e confirmar a origem do projeto.
- [x] Persistir `worldOrigin`/`worldLocation` no projeto offline, exibir o local escolhido no cabeçalho e somá-lo às posições locais na exportação Pawn.
- [ ] Evoluir a base vetorial para uma base cartográfica detalhada do mundo SA fornecida/validada pelo usuário, sem usar uma imagem aleatória ou não licenciada.
