package com.example.inventory.ui

import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.createSavedStateHandle
import androidx.lifecycle.viewmodel.CreationExtras
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.inventory.InventoryApplication

// Factory cung cấp Repository & SavedStateHandle cho các ViewModel
object AppViewModelProvider {
    val Factory = viewModelFactory {
        initializer { HomeViewModel(inventoryApp().container.itemsRepository) }
        initializer { ItemEntryViewModel(inventoryApp().container.itemsRepository) }
        initializer {
            ItemDetailsViewModel(createSavedStateHandle(), inventoryApp().container.itemsRepository)
        }
        initializer {
            ItemEditViewModel(createSavedStateHandle(), inventoryApp().container.itemsRepository)
        }
    }
}

fun CreationExtras.inventoryApp(): InventoryApplication =
    (this[ViewModelProvider.AndroidViewModelFactory.APPLICATION_KEY] as InventoryApplication)
