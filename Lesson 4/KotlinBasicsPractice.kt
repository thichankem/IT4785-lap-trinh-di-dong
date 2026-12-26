// Lesson 4 - Unit 1 Pathway 1 (Lab 1.1.5): Practice Kotlin Basics
fun main() {
    // 1. In nhiều dòng thông báo
    println("Use the val keyword when the value doesn't change.")
    println("Use the var keyword when the value can change.")
    println("When you define a function, you define the parameters that can be passed to it.")
    println("When you call a function, you pass arguments for the parameters.")

    // 2. Sửa lỗi cú pháp in chuỗi
    println("New chat message from a friend")

    // 3. String templates
    val discountPercentage = 20
    val item = "Google Chromecast"
    val offer = "Sale - Up to $discountPercentage% discount on $item! Hurry up!"
    println(offer)

    // 4. Cộng số nguyên (thay vì nối chuỗi)
    val numberOfAdults = 20
    val numberOfKids = 30
    println("The total party size is: ${numberOfAdults + numberOfKids}")

    // 5. Message formatting
    val baseSalary = 5000
    val bonusAmount = 1000
    println("Congratulations for your bonus! You will receive a total of ${baseSalary + bonusAmount} (additional bonus).")

    // 6. Phép toán cơ bản
    val firstNumber = 10
    val secondNumber = 5
    val thirdNumber = 8
    println("$firstNumber + $secondNumber = ${add(firstNumber, secondNumber)}")
    println("$firstNumber - $thirdNumber = ${subtract(firstNumber, thirdNumber)}")

    // 7. Default parameters
    println(displayAlertMessage(emailId = "user_one@gmail.com"))
    println(displayAlertMessage("Windows", "user_two@gmail.com"))

    // 8. Pedometer
    println("Walking 4000 steps burns ${pedometerStepsToCalories(4000)} calories")

    // 9. So sánh hai số
    println("Have I spent more time today? ${compareTime(300, 250)}")

    // 10. Tách hàm dùng chung cho thời tiết
    printWeatherForCity("Ankara", 27, 31, 82)
    printWeatherForCity("Tokyo", 32, 36, 10)
    printWeatherForCity("Cape Town", 59, 64, 2)
    printWeatherForCity("Guatemala City", 50, 55, 7)
}

fun add(a: Int, b: Int) = a + b
fun subtract(a: Int, b: Int) = a - b

fun displayAlertMessage(operatingSystem: String = "Unknown OS", emailId: String): String =
    "There's a new sign-in request on $operatingSystem for your Google Account $emailId."

fun pedometerStepsToCalories(numberOfSteps: Int): Double = numberOfSteps * 0.04

fun compareTime(timeSpentToday: Int, timeSpentYesterday: Int): Boolean =
    timeSpentToday > timeSpentYesterday

fun printWeatherForCity(city: String, lowTemp: Int, highTemp: Int, chanceOfRain: Int) {
    println("City: $city | Low: $lowTemp, High: $highTemp | Chance of rain: $chanceOfRain%")
}
