sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, Filter, FilterOperator) { // JSONModel Passed as a parameter
    "use strict";

    return Controller.extend("com.sg.training.crudapplication.controller.products", {

        onInit: function () {
            // Trigger the read operation as soon as the view loads
            this.onReadAll();
        },

        onReadAll: function () {
            var that = this;

            // getOwnerComponent
            var oModel = this.getOwnerComponent().getModel();

            oModel.read("/Products", {
                success: function (odata) {
                    console.log("Data successfully retrieved:", odata);

                    // Used the JSONModel and passed the odata,  // Backend (odata) → Frontend JSON model
                    var jModel = new JSONModel(odata);

                    var oTable = that.getView().byId("idProductsTable");

                    if (oTable) {
                        oTable.setModel(jModel);
                    } else {
                        console.error("Table not found! Check the ID in the XML.");
                    }
                },
                error: function (oError) {
                    console.error("Error reading data:", oError);
                }
            });
        },

        onSearch: function (oEvent) {
            // 1. Get the text the user typed (getParameter() is a method (function) used to extract data from the oEvent.)
            var sQuery = oEvent.getParameter("query") || oEvent.getParameter("newValue");

            // 2. Create an empty array to hold our filters
            var aFilters = [];

            // 3. If the user actually typed something, build the filter
            if (sQuery && sQuery.length > 0) {
                var oFilter = new Filter({
                    path: "ProductName",
                    operator: FilterOperator.Contains,
                    value1: sQuery,
                    caseSensitive: false
                });
                aFilters.push(oFilter);
            }

            // 4. Get the table and the items binding
            var oTable = this.byId("idProductsTable");
            var oBinding = oTable.getBinding("items");

            // 5. Apply the filter (If aFilters is empty, it resets the table to show all)
            oBinding.filter(aFilters);

        },

        onDelete: function (oEvent) {
            const that = this;

            // 1. Find out which row the user clicked
            const oListItem = oEvent.getParameter("listItem");
            const oContext = oListItem.getBindingContext();

            // 2. Extract the ProductID from that specific row
            const sProductId = oContext.getProperty("ProductID");

            // 3. Build the OData path (e.g., "/Products(1)")
            const sPath = "/Products(" + sProductId + ")";

            // 4. Ask the user to confirm
            sap.ui.require(["sap/m/MessageBox"], function (MessageBox) {
                MessageBox.confirm("Are you sure you want to delete this product?", {
                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.OK) {

                            // 5. Send the DELETE request to the server
                            const oModel = that.getOwnerComponent().getModel();
                            oModel.remove(sPath, {
                                success: function () {
                                    sap.m.MessageToast.show("Product deleted!");
                                    // 6. Refresh the local table to remove the row from the screen
                                    that.onReadAll();
                                },
                                error: function () {
                                    MessageBox.error("Failed to delete product.");
                                }
                            });
                        }
                    }
                });
            });
        },

        onItemPress: function (oEvent) {
            const oItem = oEvent.getSource();

            // 2. Get the data context bound to this specific row
            const oContext = oItem.getBindingContext();

            // 3. Extract the unique ProductID from that data
            const sProductId = oContext.getProperty("ProductID");

            // 4. Get the Router and tell it to go to 'RouteDetail', passing the ID in the trunk
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteDetail", {
                productId: sProductId
            });
        },

        onOpenCreateDialog: function () {
            const that = this;

            // Check if the Fragment is already loaded in memory
            if (!this.pDialog) {
                this.pDialog = this.loadFragment({
                    name: "com.sg.training.crudapplication.view.CreateProduct"
                });
            }

            // Open the Dialog
            this.pDialog.then(function (oDialog) {
                // Clear out any old typing from previous attempts
                that.byId("inpNewName").setValue("");
                that.byId("inpNewPrice").setValue("");
                that.byId("inpNewStock").setValue("");

                oDialog.open();
            });
        },

        onCancelCreate: function () {
            // this.byId("inpNewName").getParent().getParent().close(); // Closes the Dialog
            this.byId("_IDGenDialog").close();
        },

        onSaveNewProduct: function () {
            const that = this;
            const oModel = this.getOwnerComponent().getModel();

            // 1. Gather the data the user typed into the Fragment
            const sName = this.byId("inpNewName").getValue();
            const sPrice = this.byId("inpNewPrice").getValue();
            const sStock = this.byId("inpNewStock").getValue();

            if (!sName) {
                sap.m.MessageToast.show("Product Name is required!");
                return;
            }

            // 2. Package it into a JSON Payload exactly as the OData service expects
            const oPayload = {
                ProductName: sName,
                UnitPrice: sPrice,
                UnitsInStock: parseInt(sStock) || 0,
                Discontinued: false
            };

            // 3. Send the POST (Create) request to the server
            oModel.create("/Products", oPayload, {
                success: function () {
                    sap.m.MessageToast.show("Product Created Successfully!");
                    that.onCancelCreate(); // Close the popup
                    that.onReadAll();      // Refresh the table to show the new item!
                },
                error: function () {
                    sap.m.MessageBox.error("Failed to create product.");
                }
            });
        }
    });
});

// /results - Absolute Path
// ProductName - Relative Path