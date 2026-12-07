const tariff_cents = 500;

if(!sessionStorage.getItem("current_house") && !document.getElementById('login-form')) { location.href = 'login.html'; }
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
let manual_house_index = -1;

function read_step(steps) {
	const steps_on_page = document.querySelectorAll('.step');
	const next_step = current_step + steps;
	if (next_step < 1 || next_step > steps_on_page.length) { return; }
	current_step = next_step;

	for (var i = 0; i < steps_on_page.length; i++) {
		steps_on_page[i].style.display = 'none';
	}

	steps_on_page[current_step - 1].style.display = 'block';

	update_step_info(steps_on_page.length);
	update_progress_bar();
}

function update_step_info(max_step) {
	const manual_reading = document.getElementById('manual-reading-form') !== null;

	const names = [
		`Passo ${current_step} de ${max_step - 1} - Número do hidrômetro`,
		`Passo ${current_step} de ${max_step - 1} - Envio da foto`,
		'Finalização - leitura completa'
	];
	if (manual_reading) { names.unshift(`Passo ${current_step} de ${max_step - 1} - Identificação da casa`); }
	const step_info_element = document.querySelector('.step-info');
	
	step_info_element.textContent = names[current_step - 1];

	if (current_step == max_step) { document.querySelector('.progress-bar').style.display = 'none'; }
}

function identify_house() {
	const house_number_input_element = document.getElementById('house-number-input');
	const house_identification_name_element = document.getElementById('house-identification-name');
	const next_step_button_element = document.querySelector('.step.identification button.primary');
	const input_value = house_number_input_element.value;

	next_step_button_element.disabled = true;
	manual_house_index = -1;

	house_identification_name_element.innerHTML = 'Casa não identificada ou cadastrada';

	for (var i = 1; i < houses.length; i++) {
		if (houses[i].house_number == input_value) {
			house_identification_name_element.innerHTML = `Casa identificada${houses[i].house_name ? ': ' + houses[i].house_name : ""}`;
			next_step_button_element.disabled = false;
			manual_house_index = i;
			break;
		}
	}
}

function month_format(month) {
	const meses_ano = [ 'jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez' ];
	return `${meses_ano[month.slice(-2) - 1]}/${month.slice(0, 4)}`;
}

function currency_format(cents) { return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

function logout() {
	sessionStorage.clear();
	location.href = 'login.html';
}