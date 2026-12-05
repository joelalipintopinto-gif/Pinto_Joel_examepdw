document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEY = "via_segura_estudantes_v1";

    const dadosIniciais = [
        { id: 1, nome: "João Mucavel", telefone: "841112233", curso: "Categoria B", mensalidade: 3000, pago: 3000, aulas: 22 },
        { id: 2, nome: "Maria Sithole", telefone: "842223344", curso: "Categoria B", mensalidade: 3000, pago: 2000, aulas: 16 },
        { id: 3, nome: "Pedro Chissano", telefone: "843334455", curso: "Categoria C", mensalidade: 3000, pago: 0, aulas: 8 },
        { id: 4, nome: "Ana Mondlane", telefone: "844445566", curso: "Categoria A", mensalidade: 3000, pago: 3000, aulas: 20 },
        { id: 5, nome: "Carlos Nhantumbo", telefone: "845556677", curso: "Categoria B", mensalidade: 3000, pago: 1500, aulas: 14 }
    ];

    function carregarEstudantes() {
        const salvos = localStorage.getItem(STORAGE_KEY);
        if (!salvos) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(dadosIniciais));
            return [...dadosIniciais];
        }
        return JSON.parse(salvos);
    }

    function guardarEstudantes(lista) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
    }

    let estudantes = carregarEstudantes();

    const tbody = document.getElementById("tabela-estudantes");
    const selectEstudante = document.getElementById("select-estudante");
    const inputPesquisa = document.getElementById("pesquisa-estudante");
    const feedback = document.getElementById("admin-feedback");

    function atualizarPainel(filtro = "") {
        if (!tbody) return;
        tbody.innerHTML = "";
        selectEstudante.innerHTML = "";

        let regulares = 0;
        let comDivida = 0;
        let dividaTotal = 0;

        estudantes.forEach(function (est) {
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

        document.getElementById("kpi-total").textContent = estudantes.length;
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

            if (!nome || !/^[0-9]{9}$/.test(telefone)) {
                feedback.className = "caixa-feedback erro";
                feedback.textContent = "Preencha o nome e um telefone válido de 9 dígitos.";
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

