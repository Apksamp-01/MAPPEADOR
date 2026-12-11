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
