(function () {
  var container = document.getElementById("worldMapSvg");
  if (!container || !window.d3 || !window.topojson || !window.IQ_DATA) return;

  var sortCol = "rank";
  var sortAsc = true;

  function iqColor(iq) {
    if (iq >= 105) return "#1d4ed8";
    if (iq >= 100) return "#2563eb";
    if (iq >= 95) return "#3b82f6";
    if (iq >= 90) return "#60a5fa";
    if (iq >= 85) return "#93c5fd";
    return "#bfdbfe";
  }

  function rows(filter) {
    var sorted = Object.keys(window.IQ_DATA)
      .map(function (name) {
        return { name: name, iq: window.IQ_DATA[name].iq };
      })
      .sort(function (a, b) {
        return b.iq - a.iq;
      })
      .map(function (row, index) {
        row.rank = index + 1;
        return row;
      });
    var q = (filter || "").toLowerCase();
    var filtered = q
      ? sorted.filter(function (row) {
          return row.name.toLowerCase().indexOf(q) !== -1;
        })
      : sorted.slice();
    filtered.sort(function (a, b) {
      if (sortCol === "name") return sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      if (sortCol === "iq") return sortAsc ? a.iq - b.iq : b.iq - a.iq;
      return sortAsc ? a.rank - b.rank : b.rank - a.rank;
    });
    return { all: sorted.length, filtered: filtered };
  }

  function drawTable() {
    var body = document.getElementById("countryTableBody");
    var count = document.getElementById("countryCount");
    var search = document.getElementById("countrySearch");
    if (!body) return;
    var data = rows(search ? search.value : "");
    if (count) {
      count.textContent = search && search.value
        ? "Showing " + data.filtered.length + " results"
        : "Showing all " + data.all + " countries";
    }
    body.replaceChildren();
    data.filtered.forEach(function (row) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>#" + row.rank + "</td><td>" + row.name + "</td>" +
        '<td class="num" style="color:' + iqColor(row.iq) + ';font-weight:800">' + row.iq + "</td>";
      body.appendChild(tr);
    });
  }

  document.querySelectorAll("[data-sort]").forEach(function (button) {
    button.addEventListener("click", function () {
      var col = button.getAttribute("data-sort");
      if (sortCol === col) sortAsc = !sortAsc;
      else {
        sortCol = col;
        sortAsc = col === "rank";
      }
      drawTable();
    });
  });
  var search = document.getElementById("countrySearch");
  if (search) search.addEventListener("input", drawTable);
  drawTable();

  fetch("/vendor/countries-110m.json")
    .then(function (res) {
      if (!res.ok) throw new Error("map data");
      return res.json();
    })
    .then(function (world) {
      render(container, world);
    })
    .catch(function () {
      container.textContent = "Map failed to load.";
    });

  function render(target, world) {
    target.textContent = "";
    var width = target.offsetWidth || 960;
    var height = Math.round(width * 0.52);
    var svg = d3.select(target).append("svg").attr("viewBox", "0 0 " + width + " " + height).style("display", "block").style("width", "100%");
    svg.append("rect").attr("width", width).attr("height", height).attr("fill", "#e8f0fe");
    var projection = d3.geoNaturalEarth1().scale(width / 6.2).translate([width / 2, height / 2]);
    var path = d3.geoPath().projection(projection);
    var countries = topojson.feature(world, world.objects.countries);
    var tooltip = document.getElementById("map-tooltip");
    svg.selectAll("path")
      .data(countries.features)
      .join("path")
      .attr("d", path)
      .attr("fill", function (d) {
        var name = window.ISO_NUM[String(d.id).padStart(3, "0")];
        var data = name ? window.IQ_DATA[name] : null;
        return data ? iqColor(data.iq) : "#d1d5db";
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5)
      .on("mouseover", function (event, d) {
        var name = window.ISO_NUM[String(d.id).padStart(3, "0")];
        var data = name ? window.IQ_DATA[name] : null;
        d3.select(this).attr("stroke", "#1e40af").attr("stroke-width", 1.5);
        if (!tooltip) return;
        tooltip.innerHTML = data
          ? "<strong>" + name + "</strong><br>Average IQ: " + data.iq
          : "<strong>" + (name || "Unknown") + "</strong><br>No data";
        tooltip.style.display = "block";
      })
      .on("mousemove", function (event) {
        if (!tooltip) return;
        tooltip.style.left = event.clientX + 14 + "px";
        tooltip.style.top = event.clientY - 48 + "px";
      })
      .on("mouseout", function () {
        d3.select(this).attr("stroke", "#fff").attr("stroke-width", 0.5);
        if (tooltip) tooltip.style.display = "none";
      });
  }
})();
