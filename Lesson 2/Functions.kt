import java.util.Random

// Lesson 2 - Lab 2.1: Functions, Filters, Lambdas & Higher-order Functions
fun randomDay(): String {
    val week = arrayOf("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
    return week[Random().nextInt(week.size)]
}

fun fishFood(day: String): String = when (day) {
    "Monday" -> "flakes"
    "Wednesday" -> "redworms"
    "Thursday" -> "granules"
    "Friday" -> "mosquitoes"
    "Sunday" -> "plankton"
    else -> "nothing"
}

// Compact functions (single-expression)
fun isTooHot(temperature: Int) = temperature > 30
fun isDirty(dirty: Int) = dirty > 30
fun isSunday(day: String) = day == "Sunday"

fun shouldChangeWater(day: String, temperature: Int = 22, dirty: Int = 20): Boolean = when {
    isTooHot(temperature) -> true
    isDirty(dirty) -> true
    isSunday(day) -> true
    else -> false
}

// Tham số mặc định và named parameter
fun swim(speed: String = "fast") = println("swimming $speed")

fun feedTheFish() {
    val day = randomDay()
    val food = fishFood(day)
    println("Today is $day and the fish eat $food")
    println("Change water: ${shouldChangeWater(day)}")
}

// Higher-order function
fun updateDirty(dirty: Int, operation: (Int) -> Int): Int = operation(dirty)
fun increaseDirty(start: Int) = start + 1

fun main(args: Array<String>) {
    println("Hello, ${args.firstOrNull() ?: "Kotlin!"}")

    // Expression & Unit
    val isUnit = println("This is an expression")
    val temperature = 10
    println("isUnit=$isUnit, temp=${if (temperature > 50) "too warm" else "OK"}")

    feedTheFish()
    swim()
    swim("slow")
    swim(speed = "turtle-like")

    // Filter eager vs lazy Sequence & flatten
    val decorations = listOf("rock", "pagoda", "plastic plant", "alligator", "flowerpot")
    println("eager: ${decorations.filter { it[0] == 'p' }}")
    val lazyFiltered = decorations.asSequence().filter { it[0] == 'p' }.toList()
    println("lazy: $lazyFiltered")
    val nested = listOf(listOf("basketball", "fishing"), listOf("Los Angeles", "Chicago"))
    println("flat: ${nested.flatten()}")

    // Lambda & function reference (::)
    val waterFilter: (Int) -> Int = { dirty -> dirty / 2 }
    println("waterFilter=${updateDirty(30, waterFilter)}")
    println("increase=${updateDirty(15, ::increaseDirty)}")
    println("trailing=${updateDirty(19) { it + 23 }}")
}
