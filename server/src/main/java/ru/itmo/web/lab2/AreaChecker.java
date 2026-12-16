package ru.itmo.web.lab2;

import java.math.BigDecimal;

public final class AreaChecker {

    private static final BigDecimal TWO = BigDecimal.valueOf(2);

    private AreaChecker() {
    }

    public static boolean isHit(Point point) {
        BigDecimal x = point.x();
        BigDecimal y = point.y();
        BigDecimal r = point.r();
        BigDecimal halfR = r.divide(TWO);

        // Слева сверху: прямоугольник от (−R/2, 0) до (0, R).
        boolean inRectangle = x.signum() <= 0
                && x.compareTo(halfR.negate()) >= 0
                && y.signum() >= 0
                && y.compareTo(r) <= 0;

        // Справа сверху: четверть круга радиуса R.
        boolean inQuarterCircle = x.signum() >= 0
                && y.signum() >= 0
                && x.multiply(x).add(y.multiply(y))
                .compareTo(r.multiply(r)) <= 0;

        // Справа снизу: треугольник с границей y = x − R.
        boolean inTriangle = x.signum() >= 0
                && y.signum() <= 0
                && y.compareTo(x.subtract(r)) >= 0;

        return inRectangle || inQuarterCircle || inTriangle;
    }
}