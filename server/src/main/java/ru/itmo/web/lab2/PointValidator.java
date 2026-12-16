package ru.itmo.web.lab2;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;


public final class PointValidator {

    private static final Pattern NUMBER = Pattern.compile("-?\\d+(\\.\\d+)?");
    private static final int MAX_NUMBER_LENGTH = 10;

    private static final List<BigDecimal> ALLOWED_X = List.of(
         dec("-2"), dec("-1.5"), dec("-1"), dec("-0.5"), dec("0"),
         dec("0.5"), dec("1"), dec("1.5"), dec("2"));

    private static final List<BigDecimal> ALLOWED_R = List.of(
            dec("1"), dec("1.5"), dec("2"), dec("2.5"), dec("3"));
    private static final BigDecimal Y_MIN = dec("-3");
    private static final BigDecimal Y_MAX = dec("3");

    private PointValidator() {
    }

    public static Point validate(Map<String, String> params) {
        return validate(params, false);
    }

    public static Point validate(Map<String, String> params, boolean fromGraph) {
        BigDecimal x = parseNumber(params, "x");
        BigDecimal y = parseNumber(params, "y");
        BigDecimal r = parseNumber(params, "r");

        if (!fromGraph) {
            if (!containsValue(ALLOWED_X, x)) {
                throw new IllegalArgumentException(
                        "Допустимые значения X: -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2");
            }
            if (y.compareTo(Y_MIN) <= 0 || y.compareTo(Y_MAX) >= 0) {
                throw new IllegalArgumentException("Y должен быть в интервале (-3; 3)");
            }
        }

        if (!containsValue(ALLOWED_R, r)) {
            throw new IllegalArgumentException(
                    "Допустимые значения R: 1, 1.5, 2, 2.5, 3");
        }

        return new Point(x, y, r);
    }

    private static BigDecimal parseNumber(Map<String, String> params, String name) {
        String raw = params.get(name);
        if (raw == null || raw.isEmpty()) {
            throw new IllegalArgumentException("Параметр " + name + " не передан");
        }
        if (raw.length() > MAX_NUMBER_LENGTH) {
            throw new IllegalArgumentException("Параметр " + name + " длиннее " + MAX_NUMBER_LENGTH + " символов");
        }
        String normalized = raw.replace(',', '.');
        if (!NUMBER.matcher(normalized).matches()) {
            throw new IllegalArgumentException("Параметр " + name + " должен быть числом");
        }
        return new BigDecimal(normalized);
    }


    private static boolean containsValue(List<BigDecimal> allowed, BigDecimal value) {
        return allowed.stream().anyMatch(candidate -> candidate.compareTo(value) == 0);
    }

    private static BigDecimal dec(String value) {
        return new BigDecimal(value);
    }
}
