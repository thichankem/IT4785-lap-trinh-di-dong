package com.example.inventory.ui

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument

const val ITEM_ID_ARG = "itemId"

// Điều hướng giữa 4 màn hình: Home, ItemEntry, ItemDetails, ItemEdit
@Composable
fun InventoryNavHost(navController: NavHostController = rememberNavController()) {
    NavHost(navController = navController, startDestination = "home") {
        composable("home") {
            HomeScreen(
                navigateToItemEntry = { navController.navigate("item_entry") },
                navigateToItemDetail = { id -> navController.navigate("item_details/$id") }
            )
        }
        composable("item_entry") {
            ItemEntryScreen(navigateBack = { navController.popBackStack() })
        }
        composable(
            route = "item_details/{$ITEM_ID_ARG}",
            arguments = listOf(navArgument(ITEM_ID_ARG) { type = NavType.IntType })
        ) {
            ItemDetailsScreen(
                navigateToEditItem = { id -> navController.navigate("item_edit/$id") },
                navigateBack = { navController.navigateUp() }
            )
        }
        composable(
            route = "item_edit/{$ITEM_ID_ARG}",
            arguments = listOf(navArgument(ITEM_ID_ARG) { type = NavType.IntType })
        ) {
            ItemEditScreen(navigateBack = { navController.popBackStack() })
        }
    }
}
