const div = document.getElementById("root");
const input = document.createElement("input");
const btn = document.createElement("button");
const output = document.createElement("div");
output.id = "output";

input.type = "text";
input.placeholder = "Write somthing";
btn.textContent = "Submit";

div.appendChild(input);
div.appendChild(btn);
div.appendChild(output);

function createLetterSpan(char) {
	const span = document.createElement("span");
	span.textContent = char;
	span.style.display = "inline-block";
	span.style.padding = "1px";
	span.style.margin = "2px";
	span.style.cursor = "pointer";

	span.addEventListener("click", (event) => {
		if (event.ctrlKey || event.metaKey) {
			span.classList.toggle("selected");
		} else {
			document
				.querySelectorAll("span.selected")
				.forEach((s) => s.classList.remove("selected"));
			span.classList.add("selected");
		}
	});

	span.addEventListener("mousedown", (event) => {
		if (!span.classList.contains("selected")) return;
		event.preventDefault();
		event.stopPropagation();

		draggedElements = Array.from(document.querySelectorAll("span.selected"));

		const rect = span.getBoundingClientRect();
		offsetX = event.clientX - rect.left;
		offsetY = event.clientY - rect.top;

		dragPreview = document.createElement("div");
		dragPreview.style.position = "fixed";
		dragPreview.style.left = `${event.clientX - offsetX}px`;
		dragPreview.style.top = `${event.clientY - offsetY}px`;
		dragPreview.style.pointerEvents = "none";
		dragPreview.style.opacity = "0.7";
		dragPreview.style.background = "#90caf9";
		dragPreview.style.padding = "4px";
		dragPreview.style.borderRadius = "4px";
		dragPreview.style.zIndex = "2000";
		dragPreview.textContent = draggedElements
			.map((el) => el.textContent)
			.join("");
		document.body.appendChild(dragPreview);

		isDraggingLetters = true;
	});
	return span;
}

btn.addEventListener("click", () => {
	output.innerHTML = "";
	const text = input.value;
	for (let char of text) {
		const span = createLetterSpan(char);
		output.appendChild(span);
	}
	input.value = "";
});

document.addEventListener("click", (event) => {
	if (event.target.tagName === "SPAN") return;
	if (dragging) return;
	if (isDraggingLetters) return;

	document.querySelectorAll("span.selected").forEach((s) => {
		s.classList.remove("selected");
	});
});

let startX = 0,
	startY = 0;
let box = null;
let dragging = false;

let isDraggingLetters = false;
let draggedElements = [];
let dragPreview = null;
let offsetX = 0,
	offsetY = 0;

document.addEventListener("mousedown", (event) => {
	if (isDraggingLetters) return;
	if (event.target === input || event.target === btn) return;
	if (event.target.tagName === "SPAN") return;

	event.preventDefault();

	startX = event.clientX;
	startY = event.clientY;
	dragging = true;

	box = document.createElement("div");
	box.style.position = "fixed";
	box.style.left = `${startX}px`;
	box.style.top = `${startY}px`;
	box.style.width = "0px";
	box.style.height = "0px";
	box.style.background = "rgba(100, 150, 255, 0.2)";
	box.style.border = "1px solid rgba(100, 150, 255, 0.6)";
	box.style.zIndex = "1000";
	document.body.appendChild(box);
});

document.addEventListener("mousemove", (event) => {
	if (isDraggingLetters && dragPreview) {
		dragPreview.style.left = `${event.clientX - offsetX}px`;
		dragPreview.style.top = `${event.clientY - offsetY}px`;
	}
	if (isDraggingLetters) return;
	if (!dragging || !box) return;

	const currentX = event.clientX;
	const currentY = event.clientY;

	const left = Math.min(startX, currentX);
	const top = Math.min(startY, currentY);
	const width = Math.abs(currentX - startX);
	const height = Math.abs(currentY - startY);

	box.style.left = `${left}px`;
	box.style.top = `${top}px`;
	box.style.width = `${width}px`;
	box.style.height = `${height}px`;
});

document.addEventListener("mouseup", (event) => {
	// Drag-n-Drop
	if (isDraggingLetters) {
		isDraggingLetters = false;

		if (dragPreview) {
			dragPreview.remove();
			dragPreview = null;
		}

		const elementUnderCursor = document.elementFromPoint(
			event.clientX,
			event.clientY
		);
		const draggedText = draggedElements.map((el) => el.textContent);

		if (
			elementUnderCursor &&
			elementUnderCursor.tagName === "SPAN" &&
			!elementUnderCursor.classList.contains("selected")
		) {
			if (draggedElements.length === 1) {
				const tempText = elementUnderCursor.textContent;
				elementUnderCursor.textContent = draggedElements[0].textContent;
				draggedElements[0].textContent = tempText;
			} else {
				draggedElements.forEach((el) => el.remove());
				draggedText.forEach((char) => {
					const newSpan = createLetterSpan(char);
					output.insertBefore(newSpan, elementUnderCursor);
				});
			}
		} else {
			// Курсор на порожньому місці — створюємо абсолютно позиціоновані літери
			draggedElements.forEach((el) => el.remove());

			let currentX = event.clientX - offsetX;
			const currentY = event.clientY - offsetY;

			// First fix -------------------------------
			draggedText.forEach((char) => {
				const newSpan = createLetterSpan(char);
				newSpan.style.position = "fixed";
				newSpan.style.left = `${currentX}px`;
				newSpan.style.top = `${currentY}px`;
				newSpan.style.pointerEvents = "auto";
				newSpan.style.zIndex = "500";

				document.body.appendChild(newSpan);

				// Зміщуємо наступну літеру вправо (приблизно 15px)
				currentX += 15;
			});
		}

		draggedElements.forEach((el) => el.classList.remove("selected"));
		draggedElements = [];
	}

	// Rectangle selection
	if (!dragging) return;
	dragging = false;

	if (!box) return;

	const boxRect = box.getBoundingClientRect();
	const spans = document.querySelectorAll("span");

	spans.forEach((span) => {
		const spanRect = span.getBoundingClientRect();

		const intersects = !(
			spanRect.right < boxRect.left ||
			spanRect.left > boxRect.right ||
			spanRect.bottom < boxRect.top ||
			spanRect.top > boxRect.bottom
		);

		if (intersects) {
			span.classList.add("selected");
		}
	});

	box.remove();
	box = null;
});
