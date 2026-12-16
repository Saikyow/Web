package ru.itmo.web.lab2;

import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class CheckHistoryService {

    private static final String HISTORY_KEY = "pointsHistory";
    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm:ss");

    private long generation;
    private long hits;
    private long misses;
    private String lastClearedAt = "Ещё не очищали";

    public record Summary(long total, long hits, long misses, String lastClearedAt) {
    }

    private record SessionHistory(long generation, List<ResultRow> rows) {
    }

    public synchronized Summary summary() {
        return new Summary(hits + misses, hits, misses, lastClearedAt);
    }

    public synchronized List<ResultRow> history(HttpSession session) {
        Object saved = session.getAttribute(HISTORY_KEY);

        if (saved instanceof SessionHistory history
                && history.generation() == generation) {
            return history.rows();
        }

        session.removeAttribute(HISTORY_KEY);
        return List.of();
    }

    public synchronized void addResults(HttpSession session, List<ResultRow> checked) {
        List<ResultRow> updatedHistory = new ArrayList<>(checked);
        updatedHistory.addAll(history(session));

        session.setAttribute(
                HISTORY_KEY, new SessionHistory(generation, List.copyOf(updatedHistory)));

        long newHits = checked.stream().filter(ResultRow::hit).count();
        hits += newHits;
        misses += checked.size() - newHits;
    }

    public synchronized void clear() {
        generation++;
        hits = 0;
        misses = 0;
        lastClearedAt = LocalDateTime.now().format(DATE_FORMAT);
    }
}