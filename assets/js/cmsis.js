(function () {
  function load(name) {
    return fetch("data/" + name).then(function (r) {
      if (!r.ok) throw new Error(name);
      return r.json();
    });
  }
  function cats(rows, key) { return rows.map(function (r) { return String(r[key]); }); }
  function col(rows, key) { return rows.map(function (r) { return r[key]; }); }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.querySelector("[data-cmsis-charts]");
    if (!root || !window.JLCharts) return;

    Promise.all([
      load("fc-by-batch.json"),
      load("softmax.json"),
      load("models-armclang.json"),
      load("resnet-gcc.json")
    ]).then(function (all) {
      var fc = all[0].rows;
      var sm = all[1];
      var models = all[2];
      var gcc = all[3];

      JLCharts.render(document.getElementById("chart-fc-batch"), {
        label: "Fully connected geometric-mean speedup by batch",
        mode: "speedup",
        categories: cats(fc, "batch").map(function (b) { return "B=" + b; }),
        baseline: col(fc, "geomean"),
        optimized: fc.map(function () { return 1; }),
        series: [{ name: "All shapes at this batch", color: "#0c5f5c", cycles: col(fc, "geomean") }]
      });

      var smRows = sm.rows;
      JLCharts.render(document.getElementById("chart-softmax"), {
        label: "INT16 softmax, selected row lengths",
        mode: "cycles",
        categories: cats(smRows, "row_length"),
        baseline: col(smRows, "baseline_cycles"),
        optimized: col(smRows, "optimized_cycles"),
        series: [
          { name: "Scalar", color: "#5d6d7e", cycles: col(smRows, "baseline_cycles") },
          { name: "This change", color: "#0c5f5c", cycles: col(smRows, "optimized_cycles") }
        ]
      });

      var resnet = models.layers.filter(function (r) { return r.model === "resnet"; });
      JLCharts.render(document.getElementById("chart-resnet"), {
        label: "Arm Compiler ResNet operator cycles",
        mode: "cycles",
        categories: cats(resnet, "operator"),
        baseline: col(resnet, "baseline_cycles"),
        optimized: col(resnet, "optimized_cycles"),
        series: [
          { name: "Upstream", color: "#5d6d7e", cycles: col(resnet, "baseline_cycles") },
          { name: "This commit", color: "#0c5f5c", cycles: col(resnet, "optimized_cycles") }
        ]
      });

      var modelName = { resnet: "ResNet", vww: "Wake words", kws: "Keywords", ad: "Autoencoder" };
      JLCharts.render(document.getElementById("chart-models"), {
        label: "Arm Compiler operator sums",
        mode: "cycles",
        categories: models.sums.map(function (r) { return modelName[r.model] || r.model; }),
        baseline: col(models.sums, "baseline_cycles"),
        optimized: col(models.sums, "optimized_cycles"),
        series: [
          { name: "Upstream", color: "#5d6d7e", cycles: col(models.sums, "baseline_cycles") },
          { name: "This commit", color: "#0c5f5c", cycles: col(models.sums, "optimized_cycles") }
        ]
      });

      JLCharts.render(document.getElementById("chart-gcc"), {
        label: "GCC im2col-only ResNet convolution cycles",
        mode: "cycles",
        categories: cats(gcc.layers, "operator"),
        baseline: col(gcc.layers, "baseline_cycles"),
        optimized: col(gcc.layers, "optimized_cycles"),
        series: [
          { name: "Upstream", color: "#5d6d7e", cycles: col(gcc.layers, "baseline_cycles") },
          { name: "Row copy", color: "#0c5f5c", cycles: col(gcc.layers, "optimized_cycles") }
        ]
      });
    }).catch(function () {
      root.insertAdjacentHTML("afterbegin", "<p class=\"callout\">Charts did not load. Open this site through a local web server so the JSON files can be read. The tables below are complete without them.</p>");
    });
  });
})();
