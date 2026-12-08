document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEY = "via_segura_estudantes_v1";
    const TELEFONE_REGEX = /^(82|83|84|85|86|87|88)[0-9]{7}$/;

    function telefoneValidoOperadora(numero) {
        return TELEFONE_REGEX.test(numero);
    }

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

    const btnAlternarHorario = document.getElementById("btn-alternar-horario");
    const blocoHorario = document.getElementById("bloco-horario");

    if (btnAlternarHorario && blocoHorario) {
        btnAlternarHorario.addEventListener("click", function () {
            const estaOculto = blocoHorario.style.display === "none";
            blocoHorario.style.display = estaOculto ? "block" : "none";
            btnAlternarHorario.textContent = estaOculto
                ? "Ocultar Horário de Atendimento"
                : "Mostrar Horário de Atendimento";
        });
    }

    const formContacto = document.getElementById("form-contacto");
    const msgFormulario = document.getElementById("mensagem-formulario");
    const campoTelefone = document.getElementById("telefone");

    if (campoTelefone) {
        campoTelefone.addEventListener("input", function () {
            let digitos = campoTelefone.value.replace(/\D/g, "").slice(0, 9);
            if (digitos.length === 1 && digitos !== "8") {
                digitos = "";
            } else if (digitos.length >= 2) {
                const prefixo = digitos.slice(0, 2);
                if (!["82", "83", "84", "85", "86", "87", "88"].includes(prefixo)) {
                    digitos = digitos.slice(0, 1);
                }
            }
            campoTelefone.value = digitos;
        });
    }

    const paramsUrl = new URLSearchParams(window.location.search);
    if (msgFormulario && paramsUrl.get("nome")) {
        const telParam = (paramsUrl.get("telefone") || "").trim();
        if (telParam && !telefoneValidoOperadora(telParam)) {
            msgFormulario.className = "caixa-feedback erro";
            msgFormulario.textContent =
                "Número inválido: apenas são aceites números com 9 dígitos iniciados por 82, 83, 84, 85, 86, 87 ou 88.";
        } else {
            msgFormulario.className = "caixa-feedback sucesso";
            msgFormulario.textContent =
                "Auto-inscrição concluída com sucesso para " +
                paramsUrl.get("nome") +
                " (" +
                (paramsUrl.get("curso") || "Curso selecionado") +
                "). O registo já está disponível na Área Administrativa!";
        }
    }

    if (formContacto && msgFormulario) {
        formContacto.addEventListener("submit", function (evento) {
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
            if (!telefoneValidoOperadora(telefone)) {
                erros.push("telefone de 9 dígitos iniciado obrigatoriamente por 82, 83, 84, 85, 86, 87 ou 88");
            }
            if (!curso) erros.push("selecione o curso/categoria");
            if (!dataInicio) erros.push("indique a data pretendida de início");
            if (!reqBi || !reqMedico || !reqCriminal || !reqFotos) {
                erros.push("confirme todos os 4 requisitos documentais obrigatórios");
            }

            if (erros.length > 0) {
                evento.preventDefault();
                msgFormulario.className = "caixa-feedback erro";
                msgFormulario.textContent = "Não foi possível concluir a inscrição: " + erros.join("; ") + ".";
                return;
            }

            const listaAtual = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
            const listaFiltrada = listaAtual.filter((item) => telefoneValidoOperadora(String(item.telefone || "")));
            listaFiltrada.push({
                id: Date.now(),
                nome: nome,
                telefone: telefone,
                curso: curso,
                mensalidade: 3000,
                pago: Math.min(3000, Math.max(0, pagamentoInicial)),
                aulas: 0
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(listaFiltrada));
        });
    }
});
