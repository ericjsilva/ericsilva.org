// Filtering and sorting for the {{< wine-list >}} shortcode.
const fold = (text) =>
	text
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase();

const collator = new Intl.Collator("en", {
	numeric: true,
	sensitivity: "base",
});

// Year, Opened, Rating and Points start with the newest or highest on the first click.
const descendingFirst = new Set([0, 7, 8, 9]);

const cellValue = (row, column) => {
	const cell = row.cells[column];
	return cell.dataset.sort ?? cell.textContent.trim();
};

for (const list of document.querySelectorAll(".wine-list")) {
	const form = list.querySelector("form");
	const count = list.querySelector(".wine-list__count");
	const rows = [...list.querySelectorAll("tbody tr")].map((row) => ({
		row,
		text: fold([...row.cells].map((cell) => cell.textContent).join(" ")),
	}));

	const body = list.querySelector("tbody");
	const headers = [...list.querySelectorAll("thead th")];
	const defaultSort = form.elements.sort.value;
	let sortedBy = defaultSort;

	// Ties and blanks keep the original order, newest opened first.
	const sort = (value) => {
		sortedBy = value;
		const [column, direction] = value.split(":");
		const sign = direction === "asc" ? 1 : -1;
		const ordered = [...rows].sort((a, b) => {
			const x = cellValue(a.row, column);
			const y = cellValue(b.row, column);
			// Blank values go last in both directions.
			if (!x || !y) return Number(!x) - Number(!y);
			return sign * collator.compare(x, y);
		});
		body.append(...ordered.map(({ row }) => row));

		headers.forEach((header, index) => {
			if (index === Number(column)) {
				header.ariaSort = direction === "asc" ? "ascending" : "descending";
			} else {
				header.removeAttribute("aria-sort");
			}
		});
		// Leaves the menu blank if a header gave an order it does not list.
		form.elements.sort.value = value;
	};

	headers.forEach((header, column) => {
		const button = document.createElement("button");
		button.type = "button";
		button.textContent = header.textContent;
		header.replaceChildren(button);
		button.addEventListener("click", () => {
			const first = descendingFirst.has(column) ? "desc" : "asc";
			const flipped = first === "asc" ? "desc" : "asc";
			sort(`${column}:${sortedBy === `${column}:${first}` ? flipped : first}`);
		});
	});

	const apply = () => {
		const { q, variety, winery } = Object.fromEntries(new FormData(form));
		const terms = fold(q).split(/\s+/).filter(Boolean);
		let shown = 0;

		for (const { row, text } of rows) {
			const match =
				(!variety || row.dataset.variety === variety) &&
				(!winery || row.dataset.winery === winery) &&
				terms.every((term) => text.includes(term));
			row.hidden = !match;
			if (match) shown += 1;
		}

		count.textContent =
			shown === rows.length
				? `${rows.length} wines`
				: `${shown} of ${rows.length} wines`;
	};

	form.addEventListener("input", (event) => {
		if (event.target.name === "sort") sort(event.target.value);
		else apply();
	});
	form.addEventListener("submit", (event) => event.preventDefault());
	// The reset event fires before the fields are cleared.
	form.addEventListener("reset", () =>
		setTimeout(() => {
			sort(defaultSort);
			apply();
		}),
	);
	form.hidden = false;
	sort(defaultSort);
	apply();
}
