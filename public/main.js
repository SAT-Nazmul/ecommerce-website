function updateImageMapCoords() {
  const img = document.getElementById("office-layout");
  const areas = document.querySelectorAll(
    'map[name="officeMap"] area[data-percent-coords]'
  );

  if (!img || !img.complete) return;

  const imgWidth = img.offsetWidth;
  const imgHeight = img.offsetHeight;

  areas.forEach((area) => {
    const percentCoords = area
      .getAttribute("data-percent-coords")
      .split(",");
    const left = Math.round(
      (parseFloat(percentCoords[0]) / 100) * imgWidth
    );
    const top = Math.round(
      (parseFloat(percentCoords[1]) / 100) * imgHeight
    );
    const right = Math.round(
      (parseFloat(percentCoords[2]) / 100) * imgWidth
    );
    const bottom = Math.round(
      (parseFloat(percentCoords[3]) / 100) * imgHeight
    );

    area.setAttribute("coords", `${left},${top},${right},${bottom}`);
  });
}

// Update coordinates when image loads
const img = document.getElementById("office-layout");
if (img.complete) {
  updateImageMapCoords();
} else {
  img.addEventListener("load", updateImageMapCoords);
}

// Update coordinates on window resize (with debounce)
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(updateImageMapCoords, 100);
});


// Attach listeners once the DOM is ready
document.addEventListener("DOMContentLoaded", function () {
    const areas = document.querySelectorAll("map[name='officeMap'] area");
  
    areas.forEach(area => {
      area.addEventListener("click", function (event) {
        event.preventDefault(); // prevent jumping to href="#"
  
        // 3. Read the region id (see next section)
        const regionId = this.dataset.regionId;
  
        // Call your custom handler
        handleRegionClick(regionId, event);
      });
      area.addEventListener("mousemove", function (e) {
        // Parse the coordinates and shape
        const shape = this.getAttribute('shape').toLowerCase();
        const coords = this.getAttribute('coords').split(',').map(Number);

        // Remove any existing highlight
        let highlight = document.getElementById('highlight-region');
        if (highlight) highlight.remove();

        // Get image for reference and size
        const img = document.getElementById('office-layout');
        const imgRect = img.getBoundingClientRect();

        // Calculate overlay box properties
        let left = 0, top = 0, width = 0, height = 0;
        if (shape === 'rect') {
          // x1,y1,x2,y2
          [left, top, width, height] = [
            coords[0],
            coords[1],
            coords[2] - coords[0],
            coords[3] - coords[1]
          ];
        } else if (shape === 'poly') {
          // Compute bounding box of polygon
          const xs = [];
          const ys = [];
          for (let i = 0; i < coords.length; i += 2) {
            xs.push(coords[i]);
            ys.push(coords[i + 1]);
          }
          const minX = Math.min(...xs), maxX = Math.max(...xs);
          const minY = Math.min(...ys), maxY = Math.max(...ys);
          left = minX;
          top = minY;
          width = maxX - minX;
          height = maxY - minY;
        } else if (shape === 'circle') {
          // x, y, r
          left = coords[0] - coords[2];
          top = coords[1] - coords[2];
          width = height = coords[2] * 2;
        }

        // Create the dynamic highlight div
        highlight = document.createElement('div');
        highlight.id = 'highlight-region';
        highlight.style.position = 'absolute';
        highlight.style.left = (img.offsetLeft + left) + 'px';
        highlight.style.top = (img.offsetTop + top) + 'px';
        highlight.style.width = width + 'px';
        highlight.style.height = height + 'px';
        highlight.style.background = 'rgba(0,123,255,0.5)';
        highlight.style.pointerEvents = 'none';
        highlight.style.border = '2px dashed #0056b3';
        highlight.style.zIndex = 1000;

        // Insert highlight relative to the image
        // Make sure image's parent is position: relative
        img.parentNode.style.position = 'relative';
        img.parentNode.appendChild(highlight);


        // Remove highlight on mouseleave
        this.addEventListener("mouseleave", () => {
          const hl = document.getElementById('highlight-region');
          if (hl) hl.remove();
        }, { once: true });
      });
    });


    const img = document.getElementById("office-layout");

    img.addEventListener("click", function (e) {
        const rect = img.getBoundingClientRect();

        // Mouse position relative to the image
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);

        // Calculate position as percentage based on image size
        const imgWidth = img.offsetWidth;
        const imgHeight = img.offsetHeight;
        const xPercent = ((x / imgWidth) * 100).toFixed(2);
        const yPercent = ((y / imgHeight) * 100).toFixed(2);

        console.log("Mouse position (pixels):", x, y);
        console.log("Mouse position (percentages):", xPercent + "%", yPercent + "%");
    });

});
  
// Your custom handler function
function handleRegionClick(regionId, event) {
    console.log("Clicked region:", regionId);
    let card = document.querySelector(`[data-v-section-item][item-number="${regionId}"]`);
    if(card){
        bootstrapVueApp(card);
    }
}
  

  

