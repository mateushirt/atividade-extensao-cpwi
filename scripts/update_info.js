const graph_element = document.querySelector('.bar-graph');
if(graph_element) { update_graph_info(); }

const bills_element = document.querySelector('#bills');
if(bills_element) { update_historic_info(); }

const logo_element = document.querySelector('#logo');
if(logo_element) { update_homepage(); }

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
			<li class="homepage-button" onclick="localStorage.clear();">
				<img src="img/limpar_localstorage.jpg" alt="" onclick="this.src='img/limpar_localstorage2.jpg'">
				<h2>Limpar localStorage</h2>
			</li>
		`
	}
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

function update_reading_finish_page(hydrometer_numbers, consumption_m3, value_cents) {
	const hydrometer_number_element = document.getElementById('hydrometer-number');
	const consumption_m3_element = document.getElementById('consumption-m3');
	const bill_value_element = document.getElementById('bill-value');

	hydrometer_number_element.innerHTML = hydrometer_numbers;
	consumption_m3_element.innerHTML = consumption_m3;
	bill_value_element.innerHTML = currency_format(value_cents);
}

function update_progress_bar() {
	const progress_bar_elements = document.querySelectorAll('.progress-bar > *');

	for (var i = 0; i < progress_bar_elements.length; i++) {
		if (i < current_step) {
			progress_bar_elements[i].classList.replace('incomplete', 'complete');
		} else { progress_bar_elements[i].classList.replace('complete', 'incomplete'); }
	}
}

function update_register_page(house_name) {
	const success_message_element = document.querySelector('.success-message');
	const success_message_house_name_element = success_message_element.querySelector('.success-message-house-name');
	success_message_element.style.display = 'flex';
	success_message_house_name_element.innerHTML = house_name;
}