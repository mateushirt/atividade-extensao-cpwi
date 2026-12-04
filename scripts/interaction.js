// VERIFICAR: Jogar essas funções em arquivos .js separados, está virando um espaguete

const meses_ano = [ 'jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez' ];
const tariff_cents = 500;

// Lê os dados do formulário de login
const login_form_element = document.getElementById('login-form');
if (login_form_element) {
	login_form_element.addEventListener('submit', (event) => {
		event.preventDefault();

		const form_data = new FormData(login_form_element);
		const informed_house = Number(form_data.get('house_number'));
		const informed_password = form_data.get('house_password');

		const house_index = houses.findIndex(house => house.house_number === informed_house && house.password == informed_password);

		if (house_index === -1) {
			const error_message_element = document.querySelector('.error-message');
			error_message_element.style.display = 'block';
		} else {
			sessionStorage.setItem('current_house', house_index);
			location.href = 'index.html';
		}
	})
}

if(!sessionStorage.getItem("current_house") && !login_form_element) { location.href = 'login.html'; }
const current_house_index = sessionStorage.getItem("current_house");
const current_house_data = houses[current_house_index];
const current_house_number = current_house_data.house_number;
const current_house_name = current_house_data.house_name;
const current_house_readings = current_house_data.readings;

// Retira o logo da associação se identificar que está utilizando a imagem de placeholder (sem logo)
const logo_element = document.querySelector('#logo');
if(logo_element) {
	if(logo_element.src.endsWith('img/placeholder.jpg')) { logo_element.style.display = 'none'; }
	if(current_house_name === "ADMINISTRADOR" && current_house_number === 0) {
		const home_buttons_element = document.getElementById('homepage-buttons');
		home_buttons_element.innerHTML = `
			<li class="homepage-button">
				<a href="cadastro.html">
					<img src="img/cadastro_casas.jpg" alt="">
					<h2>Cadastro de Casas</h2>
				</a>
			</li>
			<li class="homepage-button">
				<a href="faturas_pendentes.html">
					<img src="img/faturas_pendentes.jpg" alt="">
					<h2>Faturas Pendentes</h2>
				</a>
			</li>
			<li class="homepage-button">
				<a href="leitura_manual.html">
					<img src="img/leitura_manual.jpg" alt="">
					<h2>Leitura Manual</h2>
				</a>
			</li>
			<li class="homepage-button" onclick="localStorage.clear();">
				<img src="img/limpar_localstorage.jpg" alt="" onclick="this.src='img/limpar_localstorage2.jpg'">
				<h2>Limpar localStorage</h2>
			</li>
		`
	}
}

const house_number_elements = document.querySelectorAll('.house_number');
if (house_number_elements) { for (var i = 0; i < house_number_elements.length; i++) { house_number_elements[i].innerHTML = current_house_number; }}
const house_name_elements = document.querySelectorAll('.house_name');
if (house_name_elements) {
	for (var i = 0; i < house_name_elements.length; i++) {
		if(current_house_name === null) { house_name_elements[i].innerHTML = 'Casa'; }
		else { house_name_elements[i].innerHTML = current_house_name; }
	}
}

// Atualiza os passos para realizar a leitura do hidrômetro
let current_step = 1;
function read_step(steps) {
	if (current_step + steps > 0) { current_step += steps; }
	
	const steps_on_page = document.querySelectorAll('.step');

	for (var i = 0; i < steps_on_page.length; i++) {
		steps_on_page[i].style.display = 'none';
	}

	steps_on_page[current_step - 1].style.display = 'block';

	update_step_info(steps_on_page.length);
	update_progress_bar();
}

function update_step_info (max_step) {
	const names = [`Passo ${current_step} de ${max_step - 1} - Número do hidrômetro`, `Passo ${current_step} de ${max_step - 1} - Envio da foto`, 'Finalização - leitura completa'];
	const step_info_element = document.querySelector('.step-info');

	step_info_element.textContent = names[current_step - 1];

	if (current_step == max_step) {
		document.querySelector('.progress-bar').style.display = 'none';
	}
}

function update_progress_bar () {
	const progress_bar_elements = document.querySelectorAll('.progress-bar > *');

	for (var i = 0; i < progress_bar_elements.length; i++) {
		if (i < current_step) {
			progress_bar_elements[i].classList.replace('incomplete', 'complete');
		} else { progress_bar_elements[i].classList.replace('complete', 'incomplete'); }
	}
}

const reading_label_element = document.getElementById('label-reading-picture');
const reading_input_element = document.getElementById('input-reading-picture');
if(reading_label_element && reading_input_element) {
	// Pega toda vez que o label é selecionado com o Tab e acionado com o Enter, simulando um clique no input para que ele solicite o arquivo
	reading_label_element.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			reading_input_element.click();
		}
	});

	// Pega o arquivo enviado para o input, salva ele em um link/URL temporário e aplica a imagem como imagem de fundo do input e atualiza a imagem das informações da leitura (tela de leitura finalizada)
	let reading_file_link = null;
	reading_input_element.addEventListener('change', (event) => {
		const file = event.target.files[0];
		if (!file) { return; }

		if (reading_file_link) { URL.revokeObjectURL(reading_file_link); }
		reading_file_link = URL.createObjectURL(file);

		reading_label_element.style.backgroundImage = `url('${reading_file_link}')`;

		document.querySelector('#reading-image').src = `${reading_file_link}`;
		document.querySelectorAll('.primary')[1].disabled = false;
	})
}

// Essa função é a que faz os inputs "pularem" de um para o outro ao digitar um valor na hora de fazer a medição
const input_elements = document.querySelectorAll('.numero[type=\'number\']');
if(input_elements) {
	input_elements.forEach((input, index) => {
		input.addEventListener('input', (event) => {
			if (input.value.length >= input.maxLength && index + 1 < 4) { input_elements[index + 1].focus(); }
			
			if (index == input_elements.length - 1 ||
				input_elements[input_elements.length - 1].value >= 0 ||
				input_elements[input_elements.length - 1].value != ''){
				document.querySelectorAll('.primary')[0].disabled = false;
			}
		})
	})
}

// Atualiza os dados do histórico
const graph_element = document.querySelector('.bar-graph');
const bills_element = document.querySelector('#bills');
if(graph_element && bills_element) {
	update_historic_info();
	update_graph_info();
}

function update_historic_info() {
	const readings = houses[current_house_index].readings;
	const number_boxes_elements = document.querySelectorAll('.number-box');
	const number_boxes_span_elements = [
		number_boxes_elements[0].querySelector('span'),
		number_boxes_elements[1].querySelector('span'),
		number_boxes_elements[2].querySelector('span'),
	];

	number_boxes_span_elements[0].innerHTML = `${readings[readings.length - 1].consumption_m3} m³ ${readings[readings.length - 1].status === 'pending' ? '(em análise)' : ''}`;

	var averange = 0;
	for(var i = 0; i < readings.length; i++) { averange += readings[i].consumption_m3; }
	averange /= readings.length;
	number_boxes_span_elements[1].innerHTML = `${averange.toFixed(2).replace('.', ',')} m³`;

	var greater = 0, greater_month = null;
	for(var i = 0; i < readings.length; i++) {
		if (readings[i].consumption_m3 > greater) {
			greater = readings[i].consumption_m3;
			greater_month = readings[i].month;
		}
	}
	number_boxes_span_elements[2].innerHTML = month_format(greater_month);

	if (readings.length > 0) { bills_element.innerHTML = ''; }

	for(var i = (readings.length - 1); i >= 0; i--) {
		var current = readings[i];
		bills_element.innerHTML += `
			<details>
				<summary>
					<span class="month">${month_format(current.month)} ${current.status == 'pending' ? '(em análise)' : ''}</span>
				</summary>
				
				<div class="reading-details">
					<hr>
					<table>
						<tr>
							<th>Leitura</th>
							<td>${current.hydrometer_numbers}</td>
						</tr>
						<tr>
							<th>Consumo</th>
							<td>${current.consumption_m3} m³</td>
						</tr>
						<tr>
							<th>Valor</th>
							<td>R$ ${current.value_cents / 100}</td>
						</tr>
					</table>
				</div>
			</details>
		`;
	}
}

function update_graph_info() {
	const readings = houses[current_house_index].readings.slice(-6);
	const total_months = readings.length;
	var greater_reading_consumption = 0;
	var greater_reading_month = 0;

	var counter = 0;
	for (var i = 0; i < total_months; i++) {
		counter++;
		if (counter > 6) { break; }
		
		var current = readings[i];

		if (current.consumption_m3 > greater_reading_consumption) {
			greater_reading_consumption = current.consumption_m3;
			greater_reading_month = current.month;
		}
	}

	if (total_months > 0) { graph_element.innerHTML = ''; }

	counter = 0;
	for (var i = 0; i < total_months; i++) {
		counter++;
		if (counter > 6) { break; }
		
		var current = readings[i];

		var percent = 0;
		if (current.month == greater_reading_month) { percent = 100; }
		else { percent = (current.consumption_m3 / greater_reading_consumption) * 100 }

		graph_element.innerHTML = `
		<div class="data">
			<span class="month">${month_format(current.month).slice(0, 3)}</span>
			<div class="bar ${current.status != 'confirmed' ? 'pending' : ''}" style="--porcentagem: ${percent}%;"></div>
			<span class="read">${current.consumption_m3} m³</span>
		</div>
	` + graph_element.innerHTML;
	}

	if (counter < 6) {
		for (var i = 0; i < (6 - counter); i++) {
			graph_element.innerHTML += `
				<div class="data">
					<span class="month">-</span>
					<div class="bar" style="--porcentagem: 0%;"></div>
					<span class="read">- m³</span>
				</div>
			`;
		}
	}
}

function month_format(month) { return `${meses_ano[month.slice(-2) - 1]}/${month.slice(0, 4)}`; }
function currency_format(cents) { return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

// Envia os dados da leitura do hidrômetro para o localStorage
const reading_form_element = document.getElementById('reading-form');
if (reading_form_element) {
	reading_form_element.addEventListener('submit', (event) => {
		event.preventDefault();

		const form_data = new FormData(reading_form_element);
		const now = new Date();
		const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
		const hydrometer_numbers = `${
			Number(form_data.get('number-1-input'))}${
			Number(form_data.get('number-2-input'))}${
			Number(form_data.get('number-3-input'))}${
			Number(form_data.get('number-4-input'))
		}`;
		
		const last_reading = current_house_readings[current_house_readings.length - 1];
		const previous_reading = last_reading ? Number(last_reading.hydrometer_numbers) : Number(current_house_data.initial_reading);
		const consumption_m3 = hydrometer_numbers - previous_reading;
		const value_cents = consumption_m3 * tariff_cents;
		const photo = null; // form_data.get('input-reading-picture');
		
		current_house_data.readings.push({
			"month": month,
			"hydrometer_numbers": hydrometer_numbers,
			"consumption_m3": consumption_m3,
			"value_cents": value_cents,
			"status": "pending",
			"photo": photo,
		});

		save_houses(houses);
		
		const hydrometer_number_element = document.getElementById('hydrometer-number');
		const consumption_m3_element = document.getElementById('consumption-m3');
		const bill_value_element = document.getElementById('bill-value');

		hydrometer_number_element.innerHTML = hydrometer_numbers;
		consumption_m3_element.innerHTML = consumption_m3;
		bill_value_element.innerHTML = currency_format(value_cents);
	});
}

function logout() {
	sessionStorage.clear();
	location.href = 'login.html';
}