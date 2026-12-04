const houses = houses_information();
function houses_information(){
	const saved_info = localStorage.getItem('houses');

	if (saved_info) { return JSON.parse(saved_info); }

	// Se chegou aqui, pega das informações do dados.js, transforma em string e joga no localStorage
	save_houses(houses_data);
	return houses_data;
}

function save_houses(houses) {
	const info_to_save = JSON.stringify(houses);
	localStorage.setItem('houses', info_to_save);
}