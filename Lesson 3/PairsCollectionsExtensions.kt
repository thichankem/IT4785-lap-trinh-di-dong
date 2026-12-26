// Lesson 3 - Lab 3.2: Companion Object, Pairs/Triples, Collections, Constants & Extensions
const val MAX_ROCKS = 3

object Constants {
    const val OBJECT_CONST = "object constant"
}

class Choice {
    companion object {
        const val NAME = "lyric"
        fun showDescription(name: String) = println("My favorite $name")
    }
}

open class AquariumPlant(val color: String, private val size: Int)
class GreenLeafyPlant(size: Int) : AquariumPlant("green", size)

// Extension functions & property
fun String.hasSpaces() = indexOf(' ') != -1
val AquariumPlant.isGreen: Boolean
    get() = color == "green"

fun AquariumPlant.printType() = println("AquariumPlant")
fun GreenLeafyPlant.printType() = println("GreenLeafyPlant")

// Extension với nullable receiver
fun AquariumPlant?.pull() {
    this?.apply { println("removing $color plant") }
}

fun main() {
    println("${Choice.NAME} | $MAX_ROCKS | ${Constants.OBJECT_CONST}")
    Choice.showDescription("pick")

    // Pair, Triple & destructuring
    val (tool, use) = "fish net" to "catching fish"
    val (n1, n2, n3) = Triple(6, 9, 42)
    println("$tool -> $use | $n1 $n2 $n3")

    // List & HashMap
    val nums = listOf(1, 5, 3, 4)
    val words = listOf("a", "bbb", "cc")
    println("sum=${nums.sum()}, lenSum=${words.sumOf { it.length }}")

    val scientific = hashMapOf(
        "guppy" to "poecilia reticulata",
        "catfish" to "corydoras",
        "zebra fish" to "danio rerio"
    )
    println(scientific["guppy"])
    println(scientific.getOrDefault("swordtail", "sorry, I don't know"))
    println(scientific.getOrElse("swordtail") { "sorry, I don't know" })

    // Extension resolution tĩnh theo kiểu khai báo
    println("hasSpaces=${"hello world".hasSpaces()}")
    val greenPlant = GreenLeafyPlant(size = 10)
    val baseRef: AquariumPlant = greenPlant
    greenPlant.printType()
    baseRef.printType()
    println("isGreen=${greenPlant.isGreen}")
    val nullPlant: AquariumPlant? = null
    nullPlant.pull()
}
