/*global QUnit*/

sap.ui.define([
	"com/sg/training/crudapplication/controller/products.controller"
], function (Controller) {
	"use strict";

	QUnit.module("products Controller");

	QUnit.test("I should test the products controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
