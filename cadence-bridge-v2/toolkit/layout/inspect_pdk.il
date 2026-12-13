procedure(inspectPdkCell(cell)
  let((ddCell cv cdf pcell)
    ddCell = ddGetObj("tsmc18rf" cell)
    cv = dbOpenCellViewByType("tsmc18rf" cell "layout" "maskLayout" "r")
    unless(ddCell && cv
      error("PDK cell cannot be opened: %s\n" cell)
    )
    printf("PDK_CELL %s physical_bbox=%L shapes=%d\n"
      cell cv~>bBox length(cv~>shapes))
    cdf = cdfGetBaseCellCDF(ddCell)
    pcell = cv~>superMaster
    when(pcell
      printf("PDK_PCELL_PARAMETERS %s %L\n" cell pcell~>parameters)
      foreach(par pcell~>parameters~>value
        printf("PDK_PCELL_VALUE %s %L %L %L\n" cell par~>name par~>valueType par~>value)
      )
    )
    foreach(par cdf~>parameters
      printf("PDK_CDF %s %s %L %L\n" cell par~>name par~>type par~>defValue)
    )
    foreach(term cv~>terminals
      foreach(pin term~>pins
        foreach(fig pin~>figs
          printf("PDK_PIN %s %s %L %L\n" cell term~>name fig~>lpp fig~>bBox)
        )
      )
    )
    when(cell == "nmos2v"
      foreach(via techGetTechFile(cv)~>viaDefs
        printf("PDK_VIA %L %L\n" via~>name via~>defName)
      )
    )
    dbClose(cv)
  )
)

foreach(cell list("nmos2v" "pmos2v" "rphripoly" "mimcap_m6")
  errset(inspectPdkCell(cell) t)
)
printf("PDK_INSPECTION_FINISHED\n")
exit()
