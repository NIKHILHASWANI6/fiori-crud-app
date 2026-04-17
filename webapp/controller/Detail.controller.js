sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History", // We need this to make the Back button work
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (Controller, History, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("com.sg.training.crudapplication.controller.Detail", {

        onInit: function () {

            // 1. Create the View Model (The "Security Badge")
            // editMode is FALSE by default, meaning it starts as "Display Only"
            const oViewModel = new JSONModel({
                editMode: false
            });

            // 2. Attach it to the View so the XML can read it
            this.getView().setModel(oViewModel, "viewModel");

            // Attach a listener to the Router. Every time "RouteDetail" is hit, run _onObjectMatched
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteDetail").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            // 1. Extract the ID from the URL (e.g., if URL is Detail/1, sProductId = 1)
            const sProductId = oEvent.getParameter("arguments").productId;

            // 2. Build the OData path (e.g., "/Products(1)")
            const sObjectPath = "/Products(" + sProductId + ")";

            // 3. Bind the ENTIRE view to this specific path using the default OData model
            this.getView().bindElement({
                path: sObjectPath
            });
        },

        onNavBack: function () {

            // 1. Wipe the clipboard clean! Discard any unsaved changes in the OData model.
            // this.getView().getModel().resetChanges();

            // 2. Lock the screen back to Display Only mode.
            // this.getView().getModel("viewModel").setProperty("/editMode", false);

            // Logic for the Back arrow button
            const oHistory = History.getInstance();
            const sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1); // Go back in browser history
            } else {
                const oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("Routeproducts", {}, true); // Fallback to list page
            }
        },
        onEdit: function () {
            // Flips the switch to TRUE. The XML instantly hides Edit, shows Save, and unlocks the Input box.
            this.getView().getModel("viewModel").setProperty("/editMode", true);
        },

        onSave: function () {
            // 1. Flips the switch back to FALSE immediately so it goes back to "Display Only"
            this.getView().getModel("viewModel").setProperty("/editMode", false);

            // 2. Submit the changes to the Mock Data
            const oModel = this.getView().getModel();

            oModel.submitChanges({
                success: function () {
                    MessageToast.show("Stock updated successfully!");
                },
                error: function () {
                    MessageToast.show("Error updating stock.");
                }
            });
        }

        // onCancel: function () {
        //     // 1. Flip the switch back to FALSE
        //     this.getView().getModel("viewModel").setProperty("/editMode", false);

        //     // 2. Tell the OData model to discard any typing the user just did
        //     this.getView().getModel().resetChanges();
        // },
    });
});