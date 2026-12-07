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

// Pega o arquivo enviado para o input, salva ele em um link/URL temporário e aplica a imagem como imagem de fundo do input e atualiza a imagem das informações da leitura (tela de leitura finalizada)
const reading_label_element = document.getElementById('label-reading-picture');
const reading_input_element = document.getElementById('input-reading-picture');
if(reading_label_element && reading_input_element) {
	reading_label_element.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			reading_input_element.click();
		}
	});

	let reading_file_link = null;
	reading_input_element.addEventListener('change', (event) => {
		const file = event.target.files[0];
		if (!file) { return; }

		if (reading_file_link) { URL.revokeObjectURL(reading_file_link); }
		reading_file_link = URL.createObjectURL(file);

		reading_label_element.style.backgroundImage = `url('${reading_file_link}')`;

		const reading_image_element = document.querySelector('#reading-image');
		if (reading_image_element) { reading_image_element.src = `${reading_file_link}`; }
		document.querySelector('.step.picture button[type="submit"]').disabled = false;
	})
}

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
			Number(form_data.get('number-1-input')[0])}${
			Number(form_data.get('number-2-input')[0])}${
			Number(form_data.get('number-3-input')[0])}${
			Number(form_data.get('number-4-input')[0])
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

// Envia os dados da leitura manual para o localStorage
const manual_reading_form_element = document.getElementById('manual-reading-form');
if (manual_reading_form_element) {
	const house_number_input_element = document.getElementById('house-number-input');
	house_number_input_element.addEventListener('input', () => {
		identify_house();
	});

	manual_reading_form_element.addEventListener('submit', (event) => {
		event.preventDefault();

		// VERIFICAR: validar se todos os campos foram realmente preenchidos e só então avançar. Caso não esteja, emitir mensagem de erro e dar break

		const form_data = new FormData(manual_reading_form_element);
		const now = new Date();
		const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

		const hydrometer_numbers = `${
			Number(form_data.get('number-1-input')[0])}${
			Number(form_data.get('number-2-input')[0])}${
			Number(form_data.get('number-3-input')[0])}${
			Number(form_data.get('number-4-input')[0])
		}`;
		const house_data = houses[manual_house_index];
		const last_reading = house_data.readings[house_data.readings.length - 1];
		const previous_reading = last_reading ? Number(last_reading.hydrometer_numbers) : Number(house_data.initial_reading);
		const consumption_m3 = hydrometer_numbers - previous_reading;
		const value_cents = consumption_m3 * tariff_cents;
		const photo = null; // form_data.get('input-reading-picture');
		
		house_data.readings.push({
			"month": month,
			"hydrometer_numbers": hydrometer_numbers,
			"consumption_m3": consumption_m3,
			"value_cents": value_cents,
			"status": "confirmed",
			"photo": photo,
		});

		save_houses(houses);
		document.querySelector('.step.finished .house_name').innerHTML = house_data.house_name ?? `Casa ${house_data.house_number}`;
		update_reading_finish_page(hydrometer_numbers, consumption_m3, value_cents);
		read_step(+1);
	});
}

// Essa função é a que faz os inputs "pularem" de um para o outro ao digitar um valor na hora de fazer a medição
const input_elements = document.querySelectorAll('.numero[type=\'number\']');
if(input_elements) {
	input_elements.forEach((input, index) => {
		input.addEventListener('input', (event) => {
			if (input.value.length >= input.maxLength && index + 1 < 4) { input_elements[index + 1].focus(); }

			// VERIFICAR: validar se todos os campos estão preenchidos
			
			var all_filled = true;
			for (var i = 0; i < input_elements.length; i++) { if (input_elements[i].value === '') { all_filled = false; } }

			const next_step_button_element = document.querySelector('.step.read button.primary');
			if (next_step_button_element) { next_step_button_element.disabled = !all_filled; }
		})
	})
}

const register_form_element = document.getElementById('register-form');
if (register_form_element) {
	register_form_element.addEventListener('submit', (event) => {
		event.preventDefault();

		const form_data = new FormData(register_form_element);

		const house_number = Number(form_data.get('register-house-number-input'));
		const house_name = form_data.get('register-house-name-input');
		const house_password = form_data.get('register-password-input');
		const house_initial_reading = `${
			Number(form_data.get('number-1-input')[0])}${
			Number(form_data.get('number-2-input')[0])}${
			Number(form_data.get('number-3-input')[0])}${
			Number(form_data.get('number-4-input')[0])
		}`;

		houses.push({
			"house_number": house_number,
			"house_name": house_name,
			"password": house_password,
			'initial_reading': house_initial_reading,
			"readings": [],
		});

		save_houses(houses);
		register_form_element.reset();
		update_register_page(house_name);
	})
}