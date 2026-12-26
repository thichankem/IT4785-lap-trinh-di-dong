package com.example.coroutines

import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

/**
 * Lab 5.1.2: Introduction to Coroutines in Kotlin Playground
 * Minh họa: suspend, runBlocking, launch, async/await, coroutineScope, withContext và cancellation.
 */
fun main() {
    // 1. Chạy tuần tự vs song song với async/await
    val time = measureTimeMillis {
        runBlocking {
            println("=== Dự báo thời tiết (Song song với async) ===")
            println(getWeatherReport())
        }
    }
    println("Tổng thời gian chạy: ${time / 1000.0} giây\n")

    // 2. Minh họa Dispatcher & withContext
    runBlocking {
        println("=== Chuyển ngữ cảnh với withContext ===")
        println("${Thread.currentThread().name} - Bắt đầu tác vụ chính")
        withContext(Dispatchers.Default) {
            delay(300)
            println("${Thread.currentThread().name} - Đang xử lý nền")
        }
        println("${Thread.currentThread().name} - Hoàn tất")
    }
}

// Kết hợp nhiều coroutine con trong coroutineScope (Structured Concurrency)
suspend fun getWeatherReport(): String = coroutineScope {
    val forecast = async { getForecast() }
    val temperature = async {
        try {
            getTemperature()
        } catch (e: AssertionError) {
            println("Bắt lỗi: $e")
            "{Không có nhiệt độ}"
        }
    }
    "${forecast.await()} ${temperature.await()}"
}

// Hàm suspend mô phỏng gọi API dự báo thời tiết
suspend fun getForecast(): String {
    delay(1000)
    return "Sunny"
}

// Hàm suspend mô phỏng gọi API nhiệt độ
suspend fun getTemperature(): String {
    delay(1000)
    return "30°C"
}
