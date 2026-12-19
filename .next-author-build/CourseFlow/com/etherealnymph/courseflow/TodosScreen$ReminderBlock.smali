.class final Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field date:Ljava/time/LocalDate;

.field final dateBtn:Landroid/widget/TextView;

.field final dateRow:Landroid/widget/LinearLayout;

.field enabled:Z

.field hour:I

.field minute:I

.field final root:Landroid/widget/LinearLayout;

.field final synthetic this$0:Lcom/etherealnymph/courseflow/TodosScreen;

.field final timeBtn:Landroid/widget/TextView;

.field final toggle:Landroid/widget/TextView;

.field userTouched:Z


# direct methods
.method constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen;Ljava/lang/String;JLjava/time/LocalDate;II)V
    .registers 13

    .line 561
    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->this$0:Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-wide/16 v0, 0x0

    cmp-long v0, p3, v0

    const/4 v1, 0x1

    const/4 v2, 0x0

    if-lez v0, :cond_f

    move v3, v1

    goto :goto_10

    :cond_f
    move v3, v2

    .line 562
    :goto_10
    iput-boolean v3, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    if-lez v0, :cond_18

    .line 563
    invoke-static {p3, p4}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object p5

    :cond_18
    iput-object p5, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    if-lez v0, :cond_24

    .line 564
    invoke-static {p3, p4}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object p5

    invoke-virtual {p5}, Ljava/time/LocalTime;->getHour()I

    move-result p6

    :cond_24
    iput p6, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->hour:I

    if-lez v0, :cond_30

    .line 565
    invoke-static {p3, p4}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object p3

    invoke-virtual {p3}, Ljava/time/LocalTime;->getMinute()I

    move-result p7

    :cond_30
    iput p7, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->minute:I

    .line 567
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p3

    invoke-static {p3}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object p3

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->root:Landroid/widget/LinearLayout;

    .line 568
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p4

    invoke-static {p4}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object p4

    .line 569
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p5

    const/high16 p6, 0x41500000    # 13.0f

    invoke-static {p5, p6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p5

    invoke-virtual {p4, v2, p5, v2, v2}, Landroid/view/View;->setPadding(IIII)V

    .line 570
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p5

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;

    move-result-object p6

    iget p6, p6, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/high16 p7, 0x41400000    # 12.0f

    invoke-static {p5, p2, p7, p6, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p2

    const/4 p5, -0x2

    const/high16 p6, 0x3f800000    # 1.0f

    .line 0
    invoke-static {v2, p5, p6, p4, p2}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    .line 572
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p2

    const-string p7, "\u5173\u95ed"

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;

    move-result-object v0

    invoke-static {p2, p7, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object p2

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->toggle:Landroid/widget/TextView;

    .line 573
    invoke-virtual {p4, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 574
    invoke-virtual {p3, p4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 576
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p4

    invoke-static {p4}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object p4

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->dateRow:Landroid/widget/LinearLayout;

    .line 577
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p7

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;

    move-result-object v0

    const-string v3, ""

    invoke-static {p7, v3, v0}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p7

    iput-object p7, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->dateBtn:Landroid/widget/TextView;

    .line 578
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object v0

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;

    move-result-object v4

    invoke-static {v0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->timeBtn:Landroid/widget/TextView;

    const v3, 0x800013

    .line 579
    invoke-virtual {p7, v3}, Landroid/widget/TextView;->setGravity(I)V

    .line 580
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v3, v2, p5, p6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {p4, p7, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 582
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v3, v2, p5, p6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 584
    invoke-static {p1}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;

    move-result-object p1

    const/high16 p5, 0x41000000    # 8.0f

    invoke-static {p1, p5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    iput p1, v3, Landroid/widget/LinearLayout$LayoutParams;->leftMargin:I

    .line 585
    invoke-virtual {p4, v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 586
    invoke-virtual {p3, p4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 588
    new-instance p1, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;

    invoke-direct {p1, p0, v2}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;I)V

    invoke-virtual {p2, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 593
    new-instance p1, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;

    invoke-direct {p1, p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;I)V

    invoke-virtual {p7, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 601
    new-instance p1, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;

    const/4 p2, 0x2

    invoke-direct {p1, p0, p2}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;I)V

    invoke-virtual {v0, p1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 610
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->update()V

    return-void
.end method


# virtual methods
.method final setMoment(J)V
    .registers 5

    const-wide/16 v0, 0x0

    cmp-long v0, p1, v0

    if-gtz v0, :cond_7

    return-void

    :cond_7
    const/4 v0, 0x1

    .line 627
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    .line 628
    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    .line 629
    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object v0

    invoke-virtual {v0}, Ljava/time/LocalTime;->getHour()I

    move-result v0

    iput v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->hour:I

    .line 630
    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object p1

    invoke-virtual {p1}, Ljava/time/LocalTime;->getMinute()I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->minute:I

    .line 631
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->update()V

    return-void
.end method

.method final update()V
    .registers 6

    .line 635
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    .line 42
    invoke-virtual {v1}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v1

    invoke-virtual {v1}, Ljava/time/DayOfWeek;->getValue()I

    move-result v1

    .line 635
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v1

    const-string v2, " \u00b7 "

    .line 0
    invoke-static {v0, v2, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 635
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->dateBtn:Landroid/widget/TextView;

    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 636
    sget-object v0, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    iget v2, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->hour:I

    invoke-static {v2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v2

    iget v3, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->minute:I

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    filled-new-array {v2, v3}, [Ljava/lang/Object;

    move-result-object v2

    const-string v3, "%02d:%02d"

    invoke-static {v0, v3, v2}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->timeBtn:Landroid/widget/TextView;

    invoke-virtual {v2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 637
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    if-eqz v0, :cond_43

    const-string v0, "\u5df2\u5f00\u542f"

    goto :goto_45

    :cond_43
    const-string v0, "\u5173\u95ed"

    :goto_45
    iget-object v3, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->toggle:Landroid/widget/TextView;

    invoke-virtual {v3, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 638
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    iget-object v4, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->this$0:Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-static {v4}, Lcom/etherealnymph/courseflow/TodosScreen;->-$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;

    move-result-object v4

    invoke-static {v3, v0, v4}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    .line 639
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    if-eqz v0, :cond_5c

    const/high16 v0, 0x3f800000    # 1.0f

    goto :goto_5f

    :cond_5c
    const v0, 0x3ed70a3d    # 0.42f

    :goto_5f
    iget-object v3, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->dateRow:Landroid/widget/LinearLayout;

    invoke-virtual {v3, v0}, Landroid/view/View;->setAlpha(F)V

    .line 640
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setEnabled(Z)V

    .line 641
    iget-boolean p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    invoke-virtual {v2, p0}, Landroid/widget/TextView;->setEnabled(Z)V

    return-void
.end method
