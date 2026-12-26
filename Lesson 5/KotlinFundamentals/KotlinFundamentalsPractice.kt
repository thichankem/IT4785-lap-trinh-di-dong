package com.example.kotlinfundamentals

/**
 * Lesson 5 - Pathway 1: Practice Kotlin Fundamentals
 * Contains complete solutions and runnable main functions for all 7 practice problems.
 */

fun main() {
    println("==================================================")
    println("LESSON 5 - PATHWAY 1: KOTLIN FUNDAMENTALS PRACTICE")
    println("==================================================")

    // Problem 1: Mobile notifications
    println("\n--- Problem 1: Mobile Notifications ---")
    val morningNotification = 51
    val eveningNotification = 135
    printNotificationSummary(morningNotification)
    printNotificationSummary(eveningNotification)

    // Problem 2: Movie-ticket price
    println("\n--- Problem 2: Movie-ticket price ---")
    val child = 5
    val adult = 28
    val senior = 87
    val isMonday = true
    println("The movie ticket price for a person aged $child is \$${ticketPrice(child, isMonday)}.")
    println("The movie ticket price for a person aged $adult is \$${ticketPrice(adult, isMonday)}.")
    println("The movie ticket price for a person aged $senior is \$${ticketPrice(senior, isMonday)}.")

    // Problem 3: Temperature converter
    println("\n--- Problem 3: Temperature converter ---")
    printFinalTemperature(27.0, "Celsius", "Fahrenheit") { 9.0 / 5.0 * it + 32 }
    printFinalTemperature(350.0, "Kelvin", "Celsius") { it - 273.15 }
    printFinalTemperature(10.0, "Fahrenheit", "Kelvin") { 5.0 / 9.0 * (it - 32) + 273.15 }

    // Problem 4: Song catalog
    println("\n--- Problem 4: Song catalog ---")
    val song = Song("Bohemian Rhapsody", "Queen", 1975, 1_500_000)
    song.printDescription()
    println("Is popular: ${song.isPopular}")

    // Problem 5: Internet profile
    println("\n--- Problem 5: Internet profile ---")
    val amanda = Person("Amanda", 33, "tennis", null)
    val atiqah = Person("Atiqah", 28, "climbing", amanda)
    amanda.showProfile()
    atiqah.showProfile()

    // Problem 6: Foldable phones
    println("\n--- Problem 6: Foldable phones ---")
    val foldablePhone = FoldablePhone()
    foldablePhone.switchOn()
    foldablePhone.checkPhoneScreenLight()
    foldablePhone.unfold()
    foldablePhone.switchOn()
    foldablePhone.checkPhoneScreenLight()

    // Problem 7: Special auction
    println("\n--- Problem 7: Special auction ---")
    val winningBid = Bid(5000, "Collector A")
    println("Item A sold for ${auctionPrice(winningBid, 2000)}.")
    println("Item B sold for ${auctionPrice(null, 3000)}.")
}

// -------------------------------------------------------------
// 1. Mobile Notifications
// -------------------------------------------------------------
fun printNotificationSummary(numberOfMessages: Int) {
    if (numberOfMessages < 100) {
        println("You have $numberOfMessages notifications.")
    } else {
        println("Your phone is blowing up! 99+ notifications.")
    }
}

// -------------------------------------------------------------
// 2. Movie-ticket price
// -------------------------------------------------------------
fun ticketPrice(age: Int, isMonday: Boolean): Int {
    return when (age) {
        in 0..12 -> 15
        in 13..60 -> if (isMonday) 25 else 30
        in 61..100 -> 20
        else -> -1
    }
}

// -------------------------------------------------------------
// 3. Temperature converter
// -------------------------------------------------------------
fun printFinalTemperature(
    initialMeasurement: Double,
    initialUnit: String,
    finalUnit: String,
    conversionFormula: (Double) -> Double
) {
    val finalMeasurement = String.format("%.2f", conversionFormula(initialMeasurement))
    println("$initialMeasurement degrees $initialUnit is $finalMeasurement degrees $finalUnit.")
}

// -------------------------------------------------------------
// 4. Song catalog
// -------------------------------------------------------------
class Song(
    val title: String,
    val artist: String,
    val yearPublished: Int,
    val playCount: Int
) {
    val isPopular: Boolean
        get() = playCount >= 1000

    fun printDescription() {
        println("$title, performed by $artist, was released in $yearPublished.")
    }
}

// -------------------------------------------------------------
// 5. Internet profile
// -------------------------------------------------------------
class Person(
    val name: String,
    val age: Int,
    val hobby: String?,
    val referrer: Person?
) {
    fun showProfile() {
        println("Name: $name")
        println("Age: $age")
        if (hobby != null) {
            print("Likes to $hobby. ")
        }
        if (referrer != null) {
            print("Has a referrer named ${referrer.name}")
            if (referrer.hobby != null) {
                print(", who likes to ${referrer.hobby}.")
            } else {
                print(".")
            }
        } else {
            print("Doesn't have a referrer.")
        }
        println("\n")
    }
}

// -------------------------------------------------------------
// 6. Foldable phones
// -------------------------------------------------------------
open class Phone(var isScreenLightOn: Boolean = false) {
    open fun switchOn() {
        isScreenLightOn = true
    }

    fun switchOff() {
        isScreenLightOn = false
    }

    fun checkPhoneScreenLight() {
        val phoneScreenLight = if (isScreenLightOn) "on" else "off"
        println("The phone screen's light is $phoneScreenLight.")
    }
}

class FoldablePhone(var isFolded: Boolean = true) : Phone() {
    override fun switchOn() {
        if (!isFolded) {
            isScreenLightOn = true
        }
    }

    fun fold() {
        isFolded = true
    }

    fun unfold() {
        isFolded = false
    }
}

// -------------------------------------------------------------
// 7. Special auction
// -------------------------------------------------------------
class Bid(val amount: Int, val bidder: String)

fun auctionPrice(bid: Bid?, minimumPrice: Int): Int {
    return bid?.amount ?: minimumPrice
}
