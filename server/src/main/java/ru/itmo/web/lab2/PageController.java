package ru.itmo.web.lab2;

import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
public class PageController {

    private final CheckHistoryService checkHistory;

    public PageController(CheckHistoryService checkHistory) {
        this.checkHistory = checkHistory;
    }

    private static final DateTimeFormatter TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm:ss");

    @ModelAttribute("xOptions")
    public List<String> xOptions() {
        return List.of("-2", "-1.5", "-1", "-0.5", "0", "0.5", "1", "1.5", "2");
    }

    @ModelAttribute("rOptions")
    public List<String> rOptions() {
        return List.of("1", "1.5", "2", "2.5", "3");
    }

    @GetMapping("/")
    public String statistics(Model model) {
        model.addAttribute("stats", checkHistory.summary());
        return "stats";
    }

    @PostMapping("/stats/clear")
    public String clearStatistics() {
        checkHistory.clear();
        return "redirect:/";
    }

    @GetMapping("/points")
    public String points(
            @RequestParam(name = "radius", defaultValue = "") String radius,
            HttpSession session,
            Model model) {
        model.addAttribute("selectedR", radius);
        model.addAttribute("results", checkHistory.history(session));
        return "points";
    }

    @PostMapping("/points")
    public String checkPoints(
            @RequestParam(name = "x", required = false) List<String> xs,
            @RequestParam(name = "y", defaultValue = "") String y,
            @RequestParam(name = "r", required = false) List<String> radii,
            @RequestParam(name = "source", defaultValue = "form") String source,
            HttpSession session,
            Model model,
            RedirectAttributes redirect) {

        String radius = radii != null && radii.size() == 1 ? radii.get(0) : "";
        List<ResultRow> checked = new ArrayList<>();

        try {
            if (xs == null || xs.isEmpty()) {
                throw new IllegalArgumentException("Выберите хотя бы одно значение X");
            }
            if (radius.isEmpty()) {
                throw new IllegalArgumentException("Выберите один радиус R");
            }

            Map<String, String> params = new HashMap<>();
            params.put("y", y.trim());
            params.put("r", radius);

            boolean fromGraph = "graph".equals(source);
            for (String x : xs) {
                long start = System.nanoTime();
                params.put("x", x);

                Point point = PointValidator.validate(params, fromGraph);
                boolean hit = AreaChecker.isHit(point);
                String elapsed = String.format("%.3f мс",
                        (System.nanoTime() - start) / 1_000_000.0);

                checked.add(new ResultRow(
                        point.x().stripTrailingZeros().toPlainString(),
                        point.y().stripTrailingZeros().toPlainString(),
                        point.r().stripTrailingZeros().toPlainString(),
                        hit,
                        LocalTime.now().format(TIME_FORMAT),
                        elapsed));
            }
        } catch (IllegalArgumentException e) {
            model.addAttribute("error", e.getMessage());
            model.addAttribute("enteredY", y);
            model.addAttribute("selectedX", xs);
            return points(radius, session, model);
        }

        checkHistory.addResults(session, checked);

        redirect.addAttribute("radius", radius);
        return "redirect:/points";
    }

    @SuppressWarnings("unchecked")
    private List<ResultRow> history(HttpSession session) {
        List<ResultRow> results = (List<ResultRow>) session.getAttribute("results");
        return results == null ? List.of() : results;
    }
}