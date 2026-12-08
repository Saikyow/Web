package ru.itmo.web.lab2;

import jakarta.servlet.DispatcherType;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/area-check")
public class AreaCheckServlet extends HttpServlet {

    private static final DateTimeFormatter TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm:ss");

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        if (request.getDispatcherType() != DispatcherType.FORWARD) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }

        String[] xValues = request.getParameterValues("x");
        if (xValues == null || xValues.length == 0) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Выберите X");
            return;
        }

        boolean fromGraph = "graph".equals(request.getParameter("source"));

        Map<String, String> params = new HashMap<>();
        params.put("y", request.getParameter("y"));
        params.put("r", request.getParameter("r"));

        List<ResultRow> checkedResults = new ArrayList<>();
        try {
            for (String xValue : xValues) {
                long startTime = System.nanoTime();
                params.put("x", xValue);

                Point point = PointValidator.validate(params, fromGraph);
                boolean hit = AreaChecker.isHit(point);
                String executionTime = String.format(
                        "%.3f мс", (System.nanoTime() - startTime) / 1_000_000.0);

                checkedResults.add(new ResultRow(
                        point.x().stripTrailingZeros().toPlainString(),
                        point.y().stripTrailingZeros().toPlainString(),
                        point.r().stripTrailingZeros().toPlainString(),
                        hit,
                        LocalTime.now().format(TIME_FORMAT),
                        executionTime));
            }
        } catch (IllegalArgumentException e) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
            return;
        }

        HttpSession session = request.getSession();
        synchronized (session) {
            @SuppressWarnings("unchecked")
            List<ResultRow> previousResults =
                    (List<ResultRow>) session.getAttribute("results");

            List<ResultRow> history = new ArrayList<>(checkedResults);
            if (previousResults != null) {
                history.addAll(previousResults);
            }

            session.setAttribute("results", List.copyOf(history));
        }

        request.setAttribute("checkedResults", checkedResults);
        request.setAttribute("r", checkedResults.get(0).r());
        request.getRequestDispatcher("/WEB-INF/views/result.jsp")
                .forward(request, response);
    }
}