package example.myapp

import kotlin.math.PI

// Lesson 3 - Lab 3.1: Classes, Constructors, Inheritance, Abstract Class & Interface
open class Aquarium(
    open var length: Int = 100,
    open var width: Int = 20,
    open var height: Int = 40
) {
    init {
        println("aquarium initializing")
    }

    // Secondary constructor tính chiều cao theo số lượng cá
    constructor(numberOfFish: Int) : this() {
        val tank = numberOfFish * 2000 * 1.1
        height = (tank / (length * width)).toInt()
    }

    open var volume: Int
        get() = width * height * length / 1000
        set(value) { height = (value * 1000) / (width * length) }

    open val shape = "rectangle"
    open var water: Double = 0.0
        get() = volume * 0.9

    fun printSize() {
        println("$shape: W=$width L=$length H=$height | Vol=$volume L | Water=$water L")
    }
}

// Kế thừa từ Aquarium (bể trụ tròn)
class TowerTank(
    override var height: Int,
    var diameter: Int
) : Aquarium(height = height, width = diameter, length = diameter) {
    override var volume: Int
        get() = (width / 2 * length / 2 * height / 1000 * PI).toInt()
        set(value) { height = ((value * 1000 / PI) / (width / 2 * length / 2)).toInt() }

    override var water = volume * 0.8
    override val shape = "cylinder"
}

// Abstract class & Interface
abstract class AquariumFish {
    abstract val color: String
}

interface FishAction {
    fun eat()
}

class Shark : AquariumFish(), FishAction {
    override val color = "gray"
    override fun eat() = println("hunt and eat fish")
}

class Plecostomus : AquariumFish(), FishAction {
    override val color = "gold"
    override fun eat() = println("eat algae")
}

fun main() {
    Aquarium(width = 25, length = 25, height = 40).printSize()
    val fishTank = Aquarium(numberOfFish = 29)
    fishTank.volume = 70
    fishTank.printSize()
    TowerTank(diameter = 25, height = 40).printSize()

    val fish: List<FishAction> = listOf(Shark(), Plecostomus())
    fish.forEach { it.eat() }
}
