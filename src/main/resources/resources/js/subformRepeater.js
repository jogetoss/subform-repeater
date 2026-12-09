(function($){
    
    $.fn.extend({
        subformRepeater : function(o){
            var target = this;
            if($(target)){
                $(target).find("> table > thead > tr.grid-row, > table > tbody > tr.grid-row, > table > tfoot > tr.grid-row").each(function(){
                    initRow($(this), o);
                });
                
                if (o.collapsedByDefault === "true" && o.collapsible === "true") {
                    $(target).find("> table > tbody > tr.grid-row").each(function(){
                        if(!$(this).hasClass("collapsed-row") && $(this).find("a.repeater-collapsible").length > 0) {
                            collapseRow($(this), o);
                        }
                    });
                    var button = $(target).find("> .subform_repeater_action > .repeater_actions_collapsible");
                    $(button).removeClass("rows_collapse");
                    $(button).addClass("rows_expand");
                    $(button).find("span").text(o.messages['expandAll']);
                }
                
                if ($(target).find("> table > tbody > tr.grid-row").length === 0) {
                    $(target).find("> .subform_repeater_action > .repeater_actions_collapsible").hide();
                }
                
                $(target).find("> .subform_repeater_action > .repeater_actions_collapsible").click(function(){
                    if ($(this).hasClass("rows_collapse")) {
                        $(this).removeClass("rows_collapse");
                        $(this).addClass("rows_expand");
                        $(this).find("span").text(o.messages['expandAll']);
                        
                        $(target).find("> table > tbody > tr.grid-row").each(function(){
                            if(!$(this).hasClass("collapsed-row")) {
                                collapseRow($(this), o);
                            }
                        });
                    } else {
                        $(this).addClass("rows_collapse");
                        $(this).removeClass("rows_expand");
                        $(this).find("span").text(o.messages['collapseAll']);
                        
                        $(target).find("> table > tbody > tr.grid-row").each(function(){
                            if($(this).hasClass("collapsed-row")) {
                                expandRow($(this), o);
                            }
                        });
                    }
                    return false;
                });
                
                $(target).find("> .subform_repeater_action > .repeater-actions-add").click(function(){
                    addRow(o, target, "list");
                    return false;
                });
                
                var sortable = $(target).find(".sortable");
                
                if (sortable.length > 0) {
                    $(sortable).sortable({
                        handle: ".order",
                        start: function( event, ui ) {
                            var subform_wrapper = $(ui.item).find(".subform_wrapper");
                            var width = $(target).find("> table > tbody > tr.grid-row:not(.ui-sortable-helper) > td.subform_wrapper").width();
                            $(subform_wrapper).width(width);
                        },
                        stop: function( event, ui ) {
                            var subform_wrapper = $(ui.item).find(".subform_wrapper");
                            $(subform_wrapper).css("width", "auto");
                        },
                        update: function( event, ui ) {
                            updatePositionIndex($(target), o);
                        }
                    });
                }
                
                updatePositionIndex($(target), o);
            }
            return target;
        }
    });
    
    function initRow(row, o) {
        if(o.readonly === undefined || o.readonly !== 'true'){
            $(row).find("a.repeater-action-delete").click(function(){
                if (confirm(o.messages['deleteRow'])) {
                    var target = $(row).closest(".subform_repeater_container");
                    $(row).remove();
                    updatePositionIndex(target, o);
                }
            });
            
            $(row).find("a.repeater-action-add").click(function(){
                addRow(o, row, "row");
            });
            
            updatePositionIndex($(row).closest(".subform_repeater_container"), o);
        }
        
        // Themes like DX X-Admin hide validators by CSS and show them only once on page load:
        // show the ones of this row the same way (moved to the front of the label)
        $(row).find(".form-cell-validator, .subform-cell-validator").each(function(){
            if ($(this).css("display") === "none") {
                $(this).parent().prepend($(this));
                $(this).show();
            }
        });
        
        $(row).find("a.repeater-collapsible").click(function(){
            if ($(row).hasClass("collapsed-row")) {
                expandRow(row, o);
            } else {
                collapseRow(row, o);
            }
        });
        attachButtonEffect();
    }
    
    function attachButtonEffect() {
        setTimeout(function () {
            Waves.attach(".subform_repeater .btn:not(.waves-button), .subform_repeater .form-button:not(.waves-button), .subform_repeater button:not(.waves-button), .subform_repeater input[type=button]:not(.waves-button), .subform_repeater input[type=reset]:not(.waves-button), .subform_repeater input[type=submit]:not(.waves-button)", [
                "btn",
                "waves-button",
                "waves-float",
            ]);
        }, 0);
    }
    
    function updatePositionIndex(target, o) {
        var position = $(target).find("> input.position");
        var uv = "";
        $(target).find("> table > thead > tr.grid-row, > table > tbody > tr.grid-row, > table > tfoot > tr.grid-row").each(function(){
            uv += $(this).find("> td > input.unique_value").val() + ";";
        });
        $(position).val(uv);
        $(target).trigger("change");
    }
    
    function addRow(o, target, mode) {
        var spinner = $("<i class='loading-spinner icon-spinner icon-spin icon-2x fas fa-spinner fa-spin fa-2x'></i>");
        
        $(target).append(spinner);
    
        $.ajax({
            type: "POST",
            dataType: "text",
            url: o.url,
            success: function(response) {
                spinner.remove();
                var newRow = $(response);
                
                if (mode === "list") {
                    $(target).find("> table > tbody").append(newRow);
                    initRow(newRow, o);
                    $(target).find("> .subform_repeater_action > .repeater_actions_collapsible").show();
                } else {
                    $(target).before(newRow);
                    initRow(newRow, o);
                }
            },
            error: function() {
                spinner.remove();
                alert("Error adding row.");
            }
        });
    }
    
    function collapseRow(row, o) {
        $(row).addClass("collapsed-row");
        $(row).find("a.repeater-collapsible").attr("title", o.messages['expand']).text(o.messages['expand']);
        var form = $(row).find("> td > .subform-container");
        var height = 45;
        form.css("height", height + "px");
        form.css("overflow", "hidden");
    }
    
    function expandRow(row, o) {
        $(row).removeClass("collapsed-row");
        $(row).find("a.repeater-collapsible").attr("title", o.messages['collapse']).text(o.messages['collapse']);
        var form = $(row).find("> td > .subform-container");
        form.css("height", "auto");
        form.css("overflow", "visible");
    }

  
    // Trigger dropdown when more actions button is clicked
    $(document).off("click.dropdownToggle");
    $(document).off("click.dropdownOutside");

    $(document).on("click.dropdownToggle", ".repeater-action .dropdown-toggle", function (e) {
        e.preventDefault();
        e.stopPropagation();
    
        const $dropdown = $(this).closest(".dropdown");
        const $menu = $dropdown.find(".dropdown-menu");
    
        $(".dropdown-menu.show").not($menu).removeClass("show");
    
        $menu.toggleClass("show");
    });

    $(document).on("click", function () {
        $(".dropdown-menu.show").removeClass("show");
    });
})(jQuery);