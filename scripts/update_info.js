const graph_element = document.querySelector('.bar-graph');
if(graph_element) { update_graph_info(); }

const bills_element = document.querySelector('#bills');
if(bills_element) { update_historic_info(); }

const logo_element = document.querySelector('#logo');
if(logo_element) { update_homepage(); }

const pending_bills_element = document.querySelector('#pending-bills');
if(pending_bills_element) { update_pending_bills(); }

const pending_payments_element = document.querySelector('#pending-payments');
if(pending_payments_element) { update_pending_payments(); }

function update_homepage() {
	if(logo_element.src.endsWith('img/placeholder.jpg')) { logo_element.style.display = 'none'; }

	if(current_house_name === "ADMINISTRADOR" && current_house_number === 0) {
		const header_element = document.querySelector('.homepage-header');
		header_element.classList.add('admin-page');
		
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
			<li class="homepage-button" onclick="localStorage.clear();" hidden>
				<img src="img/limpar_localstorage.jpg" alt="" onclick="this.src='img/limpar_localstorage2.jpg'">
				<h2>Limpar localStorage</h2>
			</li>
		`
	}
}

function update_historic_info() {
	const readings = houses[current_house_index].readings;
	if (readings.length === 0) { return; }

	const number_boxes_elements = document.querySelectorAll('.number-box');
	const number_boxes_span_elements = [
		number_boxes_elements[0].querySelector('span'),
		number_boxes_elements[1].querySelector('span'),
		number_boxes_elements[2].querySelector('span'),
	];

	number_boxes_span_elements[0].innerHTML = `${readings[readings.length - 1].consumption_m3} m³ ${readings[readings.length - 1].status === 'pending' ? '(em análise)' : ''}`;

	const last_six_readings = readings.slice(-6);
	var averange = 0;
	for(var i = 0; i < last_six_readings.length; i++) { averange += last_six_readings[i].consumption_m3; }
	averange /= last_six_readings.length;
	number_boxes_span_elements[1].innerHTML = `${averange.toFixed(2).replace('.', ',')} m³`;

	var greater = last_six_readings[0].consumption_m3;
	var greater_month = last_six_readings[0].month;
	for(var i = 0; i < last_six_readings.length; i++) {
		if (last_six_readings[i].consumption_m3 > greater) {
			greater = last_six_readings[i].consumption_m3;
			greater_month = last_six_readings[i].month;
		}
	}
	number_boxes_span_elements[2].innerHTML = month_format(greater_month);

	if (readings.length > 0) { bills_element.innerHTML = ''; }

	for(var i = (readings.length - 1); i >= 0; i--) {
		var current = readings[i];
		bills_element.innerHTML += `
			<details onclick="if (!event.target.closest('summary')) { this.open = false }" ${current.status == 'pending' ? 'class="pending"' : ''}>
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
							<td>${currency_format(current.value_cents)}</td>
						</tr>
					</table>
				</div>
			</details>
		`;
	}
}

function update_graph_info() {
	const readings = houses[current_house_index].readings.slice(-6);
	if (readings.length === 0) { return; }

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
			<div class="bar${current.status == 'pending' ? ' pending' : ''}" style="--porcentagem: ${percent}%;"></div>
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

function update_reading_finish_page(hydrometer_numbers, consumption_m3, value_cents) {
	const hydrometer_number_element = document.getElementById('hydrometer-number');
	const consumption_m3_element = document.getElementById('consumption-m3');
	const bill_value_element = document.getElementById('bill-value');

	if(hydrometer_number_element) { hydrometer_number_element.innerHTML = hydrometer_numbers; }
	if(consumption_m3_element) { consumption_m3_element.innerHTML = consumption_m3; }
	if(bill_value_element) { bill_value_element.innerHTML = currency_format(value_cents); }
}

function update_progress_bar() {
	const progress_bar_elements = document.querySelectorAll('.progress-bar > *');

	for (var i = 0; i < progress_bar_elements.length; i++) {
		if (i < current_step) {
			progress_bar_elements[i].classList.replace('incomplete', 'complete');
		} else { progress_bar_elements[i].classList.replace('complete', 'incomplete'); }
	}
}

function update_register_page(house_name, id) {
	const success_message_element = document.querySelector('.success-message');
	const error_message_element = document.querySelector('.error-message');

	if (id == 0) {
		const success_message_house_name_element = success_message_element.querySelector('.success-message-house-name');
		error_message_element.style.display = 'none';
		success_message_element.style.display = 'flex';
		success_message_house_name_element.innerHTML = house_name;
	}

	if (id == 1) {
		success_message_element.style.display = 'none';
		error_message_element.style.display = 'flex';
	}
}

function update_pending_bills() {
	var first_card = true;
	pending_bills_element.innerHTML = `
		<div class="no-content">
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="40px" width="40px" fill="#444444"><path d="M12.28,19q0.3-0.02 0.51-0.24T13,18.25q0-0.35-0.22-0.56T12.2,17.5q-1.03,0.07-2.18-0.56T8.58,14.63q-0.05-0.28-0.26-0.45T7.83,14q-0.35,0-0.58,0.26Q7.03,14.53 7.1,14.88q0.42,2.27 2,3.25T12.28,19ZM6.29,19.65Q4,17.3 4,13.8q0-2.5 1.99-5.44Q7.98,5.43 12,2q4.03,3.43 6.01,6.36T20,13.8q0,3.5-2.29,5.85T12,22q-3.42,0-5.71-2.35ZM16.3,18.24Q18,16.48 18,13.8q0-1.82-1.51-4.13Q14.98,7.38 12,4.65Q9.03,7.38 7.51,9.67Q6,11.98 6,13.8q0,2.68 1.7,4.44T12,20t4.3-1.76ZM12,12Z"/></svg>
			<p>Hum, parece que não há leituras ainda</p>
		</div>
	`;

	for(var i = 1; i < houses.length; i++) {
		var selected_house_number = houses[i].house_number;
		var selected_house_name = houses[i].house_name;
		var selected_house_readings = houses[i].readings;

		for (var j = 0; j < selected_house_readings.length; j++) {
			var month = selected_house_readings[j].month;
			var consumption_m3 = selected_house_readings[j].consumption_m3;
			var status = selected_house_readings[j].status;
			var hydrometer_numbers = selected_house_readings[j].hydrometer_numbers;
			var value_cents = selected_house_readings[j].value_cents;

			if (status != "pending") { continue; }
			if (first_card) { pending_bills_element.innerHTML = ''; first_card = false; }

			pending_bills_element.innerHTML += `
				<div class="pending-bill">
                    <div class="month">${month_format(month)}</div>
                    <div class="house-info">
						${selected_house_name != null ? `
							<span class="house_name">${selected_house_name}</span>
							<span class="house_number">(Casa ${selected_house_number})</span>
							` :
							`<span class="house_name">Casa ${selected_house_number}</span>`
						}
                    </div>

                    <table class="reading">
                        <tr>
                            <th>Leitura</th>
                            <td><span class="hydrometer-number">${hydrometer_numbers}</span></td>
                        </tr>
                        <tr>
                            <th>Consumo</th>
                            <td><span class="consumption-m3">${consumption_m3}</span> m³</td>
                        </tr>
                        <tr>
                            <th>Valor</th>
                            <td><span class="bill-value">${currency_format(value_cents)}</span></td>
                        </tr>
                    </table>

                    <div class="button-row">
                        <button class="critic-secondary icon-button" onclick="reprove_bill(${i}, ${j});">Reprovar</button>
                        <!--<button class="secondary icon-button" onclick="alert('Em desenvolvimento');">Editar</button>-->
                        <button class="primary icon-button" onclick="approve_bill(${i}, ${j});">Aprovar</button>
                    </div>
                </div>
			`;
		}
	}
}

function update_pending_payments() {
	var first_card = true;
	pending_payments_element.innerHTML = `
		<div class="no-content">
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="40px" width="40px" fill="#444444"><path d="M12.28,19q0.3-0.02 0.51-0.24T13,18.25q0-0.35-0.22-0.56T12.2,17.5q-1.03,0.07-2.18-0.56T8.58,14.63q-0.05-0.28-0.26-0.45T7.83,14q-0.35,0-0.58,0.26Q7.03,14.53 7.1,14.88q0.42,2.27 2,3.25T12.28,19ZM6.29,19.65Q4,17.3 4,13.8q0-2.5 1.99-5.44Q7.98,5.43 12,2q4.03,3.43 6.01,6.36T20,13.8q0,3.5-2.29,5.85T12,22q-3.42,0-5.71-2.35ZM16.3,18.24Q18,16.48 18,13.8q0-1.82-1.51-4.13Q14.98,7.38 12,4.65Q9.03,7.38 7.51,9.67Q6,11.98 6,13.8q0,2.68 1.7,4.44T12,20t4.3-1.76ZM12,12Z"/></svg>
			<p>Hum, parece que não há leituras ainda</p>
		</div>
	`;

	for(var i = 1; i < houses.length; i++) {
		var selected_house_number = houses[i].house_number;
		var selected_house_name = houses[i].house_name;
		var selected_house_readings = houses[i].readings;

		for (var j = 0; j < selected_house_readings.length; j++) {
			var month = selected_house_readings[j].month;
			var consumption_m3 = selected_house_readings[j].consumption_m3;
			var status = selected_house_readings[j].status;
			var hydrometer_numbers = selected_house_readings[j].hydrometer_numbers;
			var value_cents = selected_house_readings[j].value_cents;

			if (status != 'confirmed') { continue; }
			if (first_card) { pending_payments_element.innerHTML = ''; first_card = false; }

			pending_payments_element.innerHTML += `
				<div class="pending-bill">
                    <div class="month">${month_format(month)}</div>
                    <div class="house-info">
						${selected_house_name != null ? `
							<span class="house_name">${selected_house_name}</span>
							<span class="house_number">(Casa ${selected_house_number})</span>
							` :
							`<span class="house_name">Casa ${selected_house_number}</span>`
						}
                    </div>

                    <table class="reading">
                        <tr>
                            <th>Leitura</th>
                            <td><span class="hydrometer-number">${hydrometer_numbers}</span></td>
                        </tr>
                        <tr>
                            <th>Consumo</th>
                            <td><span class="consumption-m3">${consumption_m3}</span> m³</td>
                        </tr>
                        <tr>
                            <th>Valor</th>
                            <td><span class="bill-value">${currency_format(value_cents)}</span></td>
                        </tr>
                    </table>

                    <div class="button-row">
                        <button class="succcess-primary icon-button" onclick="mark_bill_as_paid(${i}, ${j});">Marcar como pago</button>
                    </div>
                </div>
			`;
		}
	}
}

function approve_bill(house_index, reading_index) {
	houses[house_index].readings[reading_index].status = 'confirmed';
	
	save_houses(houses);
	update_pending_bills();
	update_pending_payments();
}

function reprove_bill(house_index, reading_index) {
	houses[house_index].readings.splice(reading_index, 1);
	
	save_houses(houses);
	update_pending_bills();
}

function mark_bill_as_paid(house_index, reading_index) {
	houses[house_index].readings[reading_index].status = 'paid';

	save_houses(houses);
	update_pending_payments();
}