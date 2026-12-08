<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ page import="java.util.List" %>
<%@ page import="ru.itmo.web.lab2.ResultRow" %>
<!DOCTYPE html>
<html lang="ru">
<head>
    <link rel="stylesheet"
          href="${pageContext.request.contextPath}/css/style.css">
    <meta charset="UTF-8">
    <title>Результат проверки</title>
</head>
<body>
    <h1>Результат проверки</h1>

    <table>
        <thead>
            <tr>
                <th>X</th>
                <th>Y</th>
                <th>R</th>
                <th>Результат</th>
            </tr>
        </thead>
    <tbody>
    <%
        @SuppressWarnings("unchecked")
        List<ResultRow> checkedResults =
                (List<ResultRow>) request.getAttribute("checkedResults");

        for (ResultRow item : checkedResults) {
    %>
        <tr>
            <td><%= item.x() %></td>
            <td><%= item.y() %></td>
            <td><%= item.r() %></td>
            <td><%= item.hit() ? "Попадание" : "Промах" %></td>
        </tr>
    <%
        }
    %>
    </tbody>

    </table>
    <a href="${pageContext.request.contextPath}/controller?radius=${requestScope.r}">
         Вернуться к форме
    </a>



</body>
</html>