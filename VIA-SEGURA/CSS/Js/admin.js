document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEY = "via_segura_estudantes_v1";
    const AUTH_KEY = "via_segura_admin_autenticado";
    const SENHA_ADMIN = "via2026";
    const TELEFONE_REGEX = /^(82|83|84|85|86|87|88)[0-9]{7}$/;

    function telefoneValidoOperadora(numero) {
        return TELEFONE_REGEX.test(String(numero || "").trim());
    }

    const bloqueioAdmin = document.getElementById("bloqueio-admin");
    const conteudoAdmin = document.getElementById("conteudo-admin");
    const formLogin = document.getElementById("form-login-admin");
    const msgLogin = document.getElementById("mensagem-login-admin");
    const btnBloquear = document.getElementById("btn-bloquear-admin");

    function atualizarEstadoAutenticacao() {
        const autenticado = sessionStorage.getItem(AUTH_KEY) === "true";
        if (bloqueioAdmin && conteudoAdmin) {
            bloqueioAdmin.hidden = autenticado;
            conteudoAdmin.hidden = !autenticado;
        }
    }

    if (formLogin) {
        formLogin.addEventListener("submit", function (evento) {
            evento.preventDefault();
            const inputSenha = document.getElementById("senha-admin");
            const senhaDigitada = inputSenha ? inputSenha.value : "";

            if (senhaDigitada !== SENHA_ADMIN) {
                if (msgLogin) {
                    msgLogin.className = "caixa-feedback erro";
                    msgLogin.textContent = "Senha incorreta. Acesso negado.";
                }
                return;
            }

            sessionStorage.setItem(AUTH_KEY, "true");
            if (msgLogin) {
                msgLogin.className = "caixa-feedback sucesso";
                msgLogin.textContent = "Acesso autorizado.";
            }
            if (inputSenha) inputSenha.value = "";
            atualizarEstadoAutenticacao();
        });
    }

    if (btnBloquear) {
        btnBloquear.addEventListener("click", function () {
            sessionStorage.removeItem(AUTH_KEY);
            if (msgLogin) {
                msgLogin.className = "caixa-feedback";
                msgLogin.textContent = "Sessão administrativa encerrada.";
            }
            atualizarEstadoAutenticacao();
        });
    }

    atualizarEstadoAutenticacao();

    const dadosIniciais = [
        { id: 1, nome: "João Mucavel", telefone: "841112233", curso: "Categoria B", mensalidade: 3000, pago: 3000, aulas: 22 },
        { id: 2, nome: "Maria Sithole", telefone: "822223344", curso: "Categoria B", mensalidade: 3000, pago: 2000, aulas: 16 },
        { id: 3, nome: "Pedro Chissano", telefone: "863334455", curso: "Categoria C", mensalidade: 3000, pago: 0, aulas: 8 },
        { id: 4, nome: "Ana Mondlane", telefone: "854445566", curso: "Categoria A", mensalidade: 3000, pago: 3000, aulas: 20 },
        { id: 5, nome: "Carlos Nhantumbo", telefone: "835556677", curso: "Categoria B", mensalidade: 3000, pago: 1500, aulas: 14 }
    ];

    function carregarEstudantes() {
        const salvos = localStorage.getItem(STORAGE_KEY);
        if (!salvos) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(dadosIniciais));
            return [...dadosIniciais];
        }
        try {
            const parsed = JSON.parse(salvos);
            const validos = Array.isArray(parsed)
                ? parsed.filter((item) => telefoneValidoOperadora(item && item.telefone))
                : [];
            if (validos.length === 0 && parsed.length === 0) {
                return [];
            }
            if (validos.length !== parsed.length) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(validos));
            }
            return validos;
        } catch (err) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(dadosIniciais));
            return [...dadosIniciais];
        }
    }

    function guardarEstudantes(lista) {
        const apenasValidos = lista.filter((item) => telefoneValidoOperadora(item && item.telefone));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(apenasValidos));
    }

    let estudantes = carregarEstudantes();

    const tbody = document.getElementById("tabela-estudantes");
    const selectEstudante = document.getElementById("select-estudante");
    const inputPesquisa = document.getElementById("pesquisa-estudante");
    const feedback = document.getElementById("admin-feedback");
    const campoAdmTelefone = document.getElementById("adm-telefone");

    if (campoAdmTelefone) {
        campoAdmTelefone.addEventListener("input", function () {
            let digitos = campoAdmTelefone.value.replace(/\D/g, "").slice(0, 9);
            if (digitos.length === 1 && digitos !== "8") {
                digitos = "";
            } else if (digitos.length >= 2) {
                const prefixo = digitos.slice(0, 2);
                if (!["82", "83", "84", "85", "86", "87", "88"].includes(prefixo)) {
                    digitos = digitos.slice(0, 1);
                }
            }
            campoAdmTelefone.value = digitos;
        });
    }

    function atualizarPainel(filtro = "") {
        if (!tbody) return;
        tbody.innerHTML = "";
        selectEstudante.innerHTML = "";

        let regulares = 0;
        let comDivida = 0;
        let dividaTotal = 0;

        estudantes.forEach(function (est) {
            if (!telefoneValidoOperadora(est.telefone)) return;

            const divida = Math.max(0, est.mensalidade - est.pago);
            const regular = divida === 0;
            const aptoExame = regular && est.aulas >= 20;

            if (regular) regulares++;
            else comDivida++;
            dividaTotal += divida;

            const opt = document.createElement("option");
            opt.value = est.id;
            opt.textContent = est.nome + " (" + est.curso + ")";
            selectEstudante.appendChild(opt);

            const termo = filtro.toLowerCase();
            if (termo && !est.nome.toLowerCase().includes(termo) && !est.curso.toLowerCase().includes(termo)) {
                return;
            }

            const tr = document.createElement("tr");
            tr.innerHTML =
                "<td><strong>" + est.nome + "</strong></td>" +
                "<td>" + est.telefone + "</td>" +
                "<td>" + est.curso + "</td>" +
                "<td>" + est.mensalidade.toLocaleString("pt-MZ") + " MT</td>" +
                "<td>" + est.pago.toLocaleString("pt-MZ") + " MT</td>" +
                "<td>" + divida.toLocaleString("pt-MZ") + " MT</td>" +
                "<td><span class='badge " + (regular ? "badge-ok" : "badge-alerta") + "'>" + (regular ? "Regular" : "Com dívida") + "</span></td>" +
                "<td>" + est.aulas + " / 20</td>" +
                "<td><span class='badge " + (aptoExame ? "badge-ok" : "badge-alerta") + "'>" + (aptoExame ? "Apto" : "Impedido") + "</span></td>";
            tbody.appendChild(tr);
        });

        document.getElementById("kpi-total").textContent = estudantes.filter((e) => telefoneValidoOperadora(e.telefone)).length;
        document.getElementById("kpi-regulares").textContent = regulares;
        document.getElementById("kpi-dividas").textContent = comDivida;
        document.getElementById("kpi-valor-divida").textContent = dividaTotal.toLocaleString("pt-MZ") + " MT";
    }

    const formNovo = document.getElementById("form-novo-estudante");
    if (formNovo) {
        formNovo.addEventListener("submit", function (e) {
            e.preventDefault();
            const nome = document.getElementById("adm-nome").value.trim();
            const telefone = document.getElementById("adm-telefone").value.trim();
            const curso = document.getElementById("adm-curso").value;
            const mensalidade = Number(document.getElementById("adm-mensalidade").value) || 3000;
            const pago = Number(document.getElementById("adm-pago").value) || 0;
            const aulas = Number(document.getElementById("adm-aulas").value) || 0;

            if (!nome || !telefoneValidoOperadora(telefone)) {
                feedback.className = "caixa-feedback erro";
                feedback.textContent =
                    "Número ou dados inválidos: o telefone deve ter 9 dígitos e começar obrigatoriamente por 82, 83, 84, 85, 86, 87 ou 88.";
                return;
            }

            estudantes.push({ id: Date.now(), nome, telefone, curso, mensalidade, pago, aulas });
            guardarEstudantes(estudantes);
            atualizarPainel(inputPesquisa.value);
            formNovo.reset();
            feedback.className = "caixa-feedback sucesso";
            feedback.textContent = "Estudante " + nome + " registado com sucesso.";
        });
    }

    document.getElementById("btn-registar-pagamento").addEventListener("click", function () {
        const id = Number(selectEstudante.value);
        const valor = Number(document.getElementById("valor-pagamento").value) || 0;
        const est = estudantes.find((item) => item.id === id);
        if (!est || valor <= 0) {
            feedback.className = "caixa-feedback erro";
            feedback.textContent = "Selecione um estudante e indique um valor válido.";
            return;
        }
        est.pago = Math.min(est.mensalidade, est.pago + valor);
        guardarEstudantes(estudantes);
        atualizarPainel(inputPesquisa.value);
        document.getElementById("valor-pagamento").value = "";
        feedback.className = "caixa-feedback sucesso";
        feedback.textContent = "Pagamento registado para " + est.nome + ".";
    });

    document.getElementById("btn-registar-aula").addEventListener("click", function () {
        const id = Number(selectEstudante.value);
        const est = estudantes.find((item) => item.id === id);
        if (!est) return;
        est.aulas += 1;
        guardarEstudantes(estudantes);
        atualizarPainel(inputPesquisa.value);
        feedback.className = "caixa-feedback sucesso";
        feedback.textContent = "Aula prática registada para " + est.nome + " (Total: " + est.aulas + ").";
    });

    document.getElementById("btn-resetar-dados").addEventListener("click", function () {
        estudantes = [...dadosIniciais];
        guardarEstudantes(estudantes);
        atualizarPainel("");
        inputPesquisa.value = "";
        feedback.className = "caixa-feedback sucesso";
        feedback.textContent = "Dados demonstrativos repostos.";
    });

    inputPesquisa.addEventListener("input", function () {
        atualizarPainel(inputPesquisa.value);
    });

    atualizarPainel();
});
