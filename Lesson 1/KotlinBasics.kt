import java.util.Arrays

// Lesson 1 - Lab 1.2: Kotlin Basics
fun main() {
    // 1. Toán tử & ép kiểu tường minh (Kotlin không tự ép kiểu)
    val i: Int = 6
    val b1: Byte = i.toByte()
    println("sum=${1 + 1}, div=${1.0 / 2.0}, times=${2.times(3)}, b1=$b1")
    val oneMillion = 1_000_000
    println("oneMillion=$oneMillion")

    // 2. val (bất biến) / var (có thể đổi) & String template
    val numberOfFish = 50
    val numberOfPlants = 23
    println("I have $numberOfFish fish and $numberOfPlants plants (total=${numberOfFish + numberOfPlants})")

    // 3. Điều kiện if/else, range và when
    if (numberOfFish > numberOfPlants) println("Good ratio!") else println("Unhealthy ratio")
    when (numberOfFish) {
        0 -> println("Empty tank")
        in 1..39 -> println("Got fish!")
        else -> println("That's a lot of fish!")
    }

    // 4. Nullability với ?, ?: (Elvis)
    var fishFoodTreats: Int? = 6
    fishFoodTreats = fishFoodTreats?.dec() ?: 0
    val rocks: Int? = null
    println("treats=$fishFoodTreats, rocks=${rocks ?: 0}")

    // 5. List, Array và vòng lặp
    val schoolList = listOf("mackerel", "trout", "halibut")
    val mutableFish = mutableListOf("tuna", "salmon", "shark").apply { remove("shark") }
    val schoolArr = arrayOf("shark", "salmon", "minnow")
    val doubled = Array(5) { it * 2 }
    println("list=$schoolList, mutable=$mutableFish")
    println("arr=${Arrays.toString(schoolArr)}, doubled=${Arrays.toString(doubled)}")

    for ((idx, el) in schoolArr.withIndex()) {
        println("Item at $idx is $el")
    }
    for (n in 5 downTo 1 step 2) print("$n ")
    println()

    var bubbles = 0
    while (bubbles < 3) bubbles++
    repeat(2) { println("A fish is swimming (bubbles=$bubbles)") }
}
