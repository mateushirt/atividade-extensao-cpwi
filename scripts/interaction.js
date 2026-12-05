// VERIFICAR: Jogar essas funções em arquivos .js separados, está virando um espaguete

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
const current_house_index = sessionStorage.getItem("current_house") ? sessionStorage.getItem("current_house") : undefined;
const current_house_data = sessionStorage.getItem("current_house") ? houses[current_house_index] : undefined;
const current_house_number = sessionStorage.getItem("current_house") ? current_house_data.house_number : undefined;
const current_house_name = sessionStorage.getItem("current_house") ? current_house_data.house_name : undefined;
const current_house_readings = sessionStorage.getItem("current_house") ? current_house_data.readings : undefined;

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

			// VERIFICAR: validar se todos os campos estão preenchidos
			
			if (index == input_elements.length - 1 ||
				input_elements[input_elements.length - 1].value >= 0 ||
				input_elements[input_elements.length - 1].value != ''){
				document.querySelectorAll('.primary')[0].disabled = false;
			}
		})
	})
}

function month_format(month) {
	const meses_ano = [ 'jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez' ];
	return `${meses_ano[month.slice(-2) - 1]}/${month.slice(0, 4)}`;
}

function currency_format(cents) { return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

// Envia os dados da leitura do hidrômetro para o localStorage
const reading_form_element = document.getElementById('reading-form');
if (reading_form_element) {
	reading_form_element.addEventListener('submit', (event) => {
		event.preventDefault();

		// VERIFICAR: validar se todos os campos foram realmente preenchidos e só então avançar. Caso não esteja, emitir mensagem de erro e dar break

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
		update_reading_finish_page(hydrometer_numbers, consumption_m3, value_cents);
		read_step(+1);
	});
}

function logout() {
	sessionStorage.clear();
	location.href = 'login.html';
}