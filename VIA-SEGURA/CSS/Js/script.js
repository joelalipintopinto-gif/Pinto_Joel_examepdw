document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEY = "via_segura_estudantes_v1";

    // 1. Simulador de Inscrição e Prestações (servicos.html)
    const selectCurso = document.getElementById("sim-curso");
    const selectPrestacoes = document.getElementById("sim-prestacoes");
    const inputExtras = document.getElementById("sim-extras");
    const btnCalcular = document.getElementById("btn-calcular");
    const resultadoSim = document.getElementById("resultado-simulador");

    function calcularOrcamento() {
        if (!selectCurso || !selectPrestacoes || !inputExtras || !resultadoSim) return;
        const base = Number(selectCurso.value) || 0;
        const parcelas = Number(selectPrestacoes.value) || 1;
        const extras = Math.max(0, Number(inputExtras.value) || 0);

        let total = base + extras * 500;
        if (parcelas === 1) {
            total = Math.round(total * 0.95);
        }
        const valorParcela = Math.round(total / parcelas);

        resultadoSim.textContent =
            parcelas === 1
                ? "Total com 5% de desconto (pronto pagamento): " + total.toLocaleString("pt-MZ") + " MT."
                : "Total estimado: " + total.toLocaleString("pt-MZ") + " MT (" + parcelas + "x de " + valorParcela.toLocaleString("pt-MZ") + " MT).";
    }

    if (btnCalcular) {
        btnCalcular.addEventListener("click", calcularOrcamento);
        selectCurso.addEventListener("change", calcularOrcamento);
        selectPrestacoes.addEventListener("change", calcularOrcamento);
        inputExtras.addEventListener("input", calcularOrcamento);
    }

    // 2. Auto-Inscrição do Estudante (contacto.html)
    const formContacto = document.getElementById("form-contacto");
    const msgFormulario = document.getElementById("mensagem-formulario");

    if (formContacto && msgFormulario) {
        formContacto.addEventListener("submit", function (evento) {
            evento.preventDefault();

            const nome = document.getElementById("nome").value.trim();
            const idade = Number(document.getElementById("idade").value);
            const bi = document.getElementById("bi").value.trim();
            const email = document.getElementById("email").value.trim();
            const telefone = document.getElementById("telefone").value.trim();
            const curso = document.getElementById("curso").value;
            const dataInicio = document.getElementById("data-inicio").value;
            const pagamentoInicial = Number(document.getElementById("pagamento-inicial").value) || 0;

            const reqBi = document.getElementById("req-bi").checked;
            const reqMedico = document.getElementById("req-medico").checked;
            const reqCriminal = document.getElementById("req-criminal").checked;
            const reqFotos = document.getElementById("req-fotos").checked;

            const erros = [];
            if (nome.length < 3) erros.push("indique o nome completo");
            if (isNaN(idade) || idade < 18) erros.push("idade mínima obrigatória de 18 anos");
            if (bi.length < 6) erros.push("número de BI válido");
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) erros.push("email válido");
            if (!/^[0-9]{9}$/.test(telefone)) erros.push("telefone com 9 dígitos numéricos");
            if (!curso) erros.push("selecione o curso/categoria");
            if (!dataInicio) erros.push("indique a data pretendida de início");
            if (!reqBi || !reqMedico || !reqCriminal || !reqFotos) {
                erros.push("confirme todos os 4 requisitos documentais obrigatórios");
            }

            if (erros.length > 0) {
                msgFormulario.className = "caixa-feedback erro";
                msgFormulario.textContent = "Não foi possível concluir a inscrição: " + erros.join("; ") + ".";
                return;
            }

            const listaAtual = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
            listaAtual.push({
                id: Date.now(),
                nome: nome,
                telefone: telefone,
                curso: curso,
                mensalidade: 3000,
                pago: Math.min(3000, Math.max(0, pagamentoInicial)),
                aulas: 0
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(listaAtual));

            msgFormulario.className = "caixa-feedback sucesso";
            msgFormulario.textContent =
                "Auto-inscrição concluída com sucesso para " + nome + " (" + curso + "). O seu registo já está ativo na área administrativa!";
            formContacto.reset();
        });
    }
});

