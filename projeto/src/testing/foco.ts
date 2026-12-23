// O Tab do userEvent, ao contrário do clique e do teclado, não devolve o foco ao documento do
// teste. Um arquivo anterior que tenha saído do documento com Tab faz o primeiro Tab do seguinte
// se perder na página do executor. Aqui cada teste começa com o documento focado.
beforeEach(() => window.focus());
