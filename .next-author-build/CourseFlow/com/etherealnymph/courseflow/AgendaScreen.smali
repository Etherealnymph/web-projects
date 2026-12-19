.class public final Lcom/etherealnymph/courseflow/AgendaScreen;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/MainActivity$Screen;


# instance fields
.field private final a:Lcom/etherealnymph/courseflow/MainActivity;

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private selectedDate:Ljava/time/LocalDate;

.field private final store:Lcom/etherealnymph/courseflow/Store;

.field private final table:Lcom/etherealnymph/courseflow/Store$Vault;

.field private final termStart:Ljava/time/LocalDate;

.field private final weekMode:Z

.field private weekMonday:Ljava/time/LocalDate;


# direct methods
.method public static synthetic $r8$lambda$043A5XYDrrx036SVZbT9jVwIO7w(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 2

    .line 487
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 487
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    add-int/lit8 v0, v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    .line 488
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$344ZZVABBA0nw5mklYqcMHmoDCQ(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 169
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    .line 170
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$FzYRkwWQANQ1g3OrSWLxAxN6pyk(Lcom/etherealnymph/courseflow/AgendaScreen;Ljava/time/LocalDate;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 259
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    const/4 p1, 0x0

    .line 260
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekMode:Z

    .line 261
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$M5mUNG_7e3hzMq7cX_dP525WuQg(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 4

    .line 268
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    const-wide/16 v1, 0x1

    .line 268
    invoke-virtual {v0, v1, v2}, Ljava/time/LocalDate;->plusWeeks(J)Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    .line 269
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$MNITgm9iXIg88bZ597SrwA8Gc_Y(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 2

    .line 418
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/AgendaScreen;->toggle(Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void
.end method

.method public static synthetic $r8$lambda$N-9SWsJ-K6SzPGzcP4aoaLKxsn8(Lcom/etherealnymph/courseflow/AgendaScreen;Ljava/lang/String;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v0, "\u5468\u89c6\u56fe"

    .line 110
    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekMode:Z

    .line 111
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static $r8$lambda$P5n-KFjcwas0fVGk4wZ9vnLUW7U(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 13

    .line 258
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    .line 258
    new-instance v9, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    invoke-direct {v9, p0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;)V

    .line 24
    iget-object v4, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v5

    .line 25
    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v8

    if-nez v0, :cond_17

    .line 26
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    :cond_17
    move-object v7, v0

    const/4 p0, 0x1

    .line 27
    invoke-virtual {v7, p0}, Ljava/time/LocalDate;->withDayOfMonth(I)Ljava/time/LocalDate;

    move-result-object v0

    filled-new-array {v0}, [Ljava/time/LocalDate;

    move-result-object v3

    .line 28
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    const-string v1, "\u9009\u62e9\u65e5\u671f"

    const-string v2, "\u519c\u5386 \u00b7 \u8282\u5047\u65e5 \u00b7 \u70b9\u51fb\u65e5\u671f\u5207\u6362"

    invoke-direct {v0, v4, v5, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 29
    invoke-static {v4}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 30
    invoke-virtual {v0, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    new-array p0, p0, [Ljava/lang/Runnable;

    .line 32
    new-instance v11, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;

    move-object v1, v11

    move-object v6, p0

    move-object v10, v0

    invoke-direct/range {v1 .. v10}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;-><init>(Landroid/widget/LinearLayout;[Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/lang/Runnable;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;Lcom/etherealnymph/courseflow/Sheet;)V

    const/4 v1, 0x0

    aput-object v11, p0, v1

    .line 140
    invoke-virtual {v11}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->run()V

    .line 141
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$PvXJiSZiuqeqmNNwdEuryHxZL70(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 2

    .line 477
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 477
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    add-int/lit8 v0, v0, -0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    .line 478
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$QiojnmczesCW7I49dKeHWv5c23s(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/AgendaScreen$Occ;Ljava/time/LocalDate;)V
    .registers 3

    .line 574
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 574
    iget-object p1, p1, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    invoke-static {p0, p1, p2}, Lcom/etherealnymph/courseflow/Pickers;->courseDetail(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;Ljava/time/LocalDate;)V

    return-void
.end method

.method public static synthetic $r8$lambda$SV4sMF_7uzMtgWtO095HS9f5WFk(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 1

    .line 213
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 213
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openNewTodo()V

    return-void
.end method

.method public static synthetic $r8$lambda$StR1yrnD8m10l-b-3oJd0ApwEJI(Lcom/etherealnymph/courseflow/AgendaScreen;Ljava/time/LocalDate;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 310
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    .line 311
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$WVyHMrZDK51cWUtVekUfu7hK7Ds(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 2

    .line 586
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/AgendaScreen;->toggle(Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void
.end method

.method public static synthetic $r8$lambda$f7eBL99-FppQI9t7th6oQ_Kc0q8(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 2

    .line 146
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x1

    .line 146
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    return-void
.end method

.method public static synthetic $r8$lambda$kdDOKDoFzbdLJGJ2K4EkoJ9wqug(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 2

    .line 512
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x0

    .line 512
    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    .line 513
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$m_2zvD7L7mhS43o0-kwv1xqz5dQ(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 4

    .line 249
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    const-wide/16 v1, 0x1

    .line 249
    invoke-virtual {v0, v1, v2}, Ljava/time/LocalDate;->minusWeeks(J)Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    .line 250
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$uxNL0DCKm1dqEK9yvF8Mul0PpjE(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/AgendaScreen$Occ;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 403
    iget-object p1, p1, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0, p1, v0}, Lcom/etherealnymph/courseflow/Pickers;->courseDetail(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;Ljava/time/LocalDate;)V

    return-void
.end method

.method public static synthetic $r8$lambda$vK4TpjgbMA1NqwgRttSgSfSXgxQ(Lcom/etherealnymph/courseflow/AgendaScreen;)V
    .registers 1

    .line 73
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 73
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openNewTodo()V

    return-void
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 5

    .line 37
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 38
    iput-object p1, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 39
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 40
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v1

    iput-object v1, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 41
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iput-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 42
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v0, Ljava/lang/String;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->termStart:Ljava/time/LocalDate;

    .line 43
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekMode:Z

    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMode:Z

    .line 44
    iget-object v1, p1, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v1

    if-nez v1, :cond_31

    .line 45
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v1

    :cond_31
    iput-object v1, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    if-eqz v0, :cond_45

    .line 47
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v0

    iget p1, p1, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    int-to-long v1, p1

    invoke-virtual {v0, v1, v2}, Ljava/time/LocalDate;->plusWeeks(J)Ljava/time/LocalDate;

    move-result-object p1

    goto :goto_49

    .line 48
    :cond_45
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object p1

    :goto_49
    iput-object p1, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMonday:Ljava/time/LocalDate;

    return-void
.end method

.method private cardLp()Landroid/widget/LinearLayout$LayoutParams;
    .registers 4

    .line 236
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x1

    const/4 v2, -0x2

    invoke-direct {v0, v1, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 238
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/high16 v1, 0x41000000    # 8.0f

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    iput p0, v0, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    return-object v0
.end method

.method private emptyRow(Ljava/lang/String;Ljava/lang/String;)Landroid/widget/LinearLayout;
    .registers 10

    .line 331
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    const/high16 v2, 0x40000000    # 2.0f

    .line 332
    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v4, 0x41600000    # 14.0f

    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v1, v3, v5, v2, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 333
    new-instance v2, Landroid/view/View;

    invoke-direct {v2, v0}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 334
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v3, p0, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v4, 0x40400000    # 3.0f

    invoke-static {v0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 335
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v4, 0x40c00000    # 6.0f

    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-direct {v3, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v1, v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 336
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x41200000    # 10.0f

    .line 337
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/4 v4, 0x0

    invoke-virtual {v2, v3, v4, v4, v4}, Landroid/view/View;->setPadding(IIII)V

    const/4 v3, 0x1

    const/high16 v5, 0x41500000    # 13.0f

    .line 338
    iget v6, p0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v0, p1, v5, v6, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p1

    invoke-virtual {v2, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 p1, 0x41380000    # 11.5f

    .line 339
    iget p0, p0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v0, p2, p1, p0, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p0

    invoke-virtual {v2, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 340
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-object v1
.end method

.method private occurrences(Ljava/time/LocalDate;)Ljava/util/ArrayList;
    .registers 11

    .line 600
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    .line 601
    iget-object v1, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->termStart:Ljava/time/LocalDate;

    if-nez v1, :cond_a

    return-object v0

    .line 602
    :cond_a
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v2, Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :cond_14
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_62

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Course;

    .line 603
    iget-object v4, v3, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v4

    :goto_26
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z

    move-result v5

    if-eqz v5, :cond_14

    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Session;

    .line 604
    invoke-static {v5, p1, v1}, Lcom/etherealnymph/courseflow/Store;->occursOn(Lcom/etherealnymph/courseflow/Store$Session;Ljava/time/LocalDate;Ljava/time/LocalDate;)Z

    move-result v6

    if-nez v6, :cond_39

    goto :goto_26

    .line 605
    :cond_39
    iget-object v6, v5, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Store;->slotById(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v6

    if-nez v6, :cond_42

    goto :goto_26

    .line 607
    :cond_42
    invoke-static {p0, v5}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result v7

    .line 608
    new-instance v8, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;

    invoke-direct {v8}, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;-><init>()V

    .line 609
    iput-object v3, v8, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    .line 610
    iput-object v5, v8, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->session:Lcom/etherealnymph/courseflow/Store$Session;

    .line 611
    iput-object v6, v8, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->startSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    if-ltz v7, :cond_5c

    .line 612
    iget-object v5, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v5, v7}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v5

    move-object v6, v5

    check-cast v6, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    :cond_5c
    iput-object v6, v8, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->endSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    .line 613
    invoke-virtual {v0, v8}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_26

    .line 616
    :cond_62
    new-instance p0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;

    const/4 p1, 0x1

    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;-><init>(I)V

    invoke-static {p0}, Ljava/util/Comparator;->comparingInt(Ljava/util/function/ToIntFunction;)Ljava/util/Comparator;

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    return-object v0
.end method

.method private segmentButton(Ljava/lang/String;Z)Landroid/widget/TextView;
    .registers 8

    .line 104
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    if-eqz p2, :cond_7

    iget v1, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    goto :goto_9

    :cond_7
    iget v1, v0, Lcom/etherealnymph/courseflow/Palette;->faint:I

    :goto_9
    const/high16 v2, 0x41500000    # 13.0f

    iget-object v3, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v3, p1, v2, v1, p2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/16 v2, 0x11

    .line 105
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v2, 0x41300000    # 11.0f

    if-eqz p2, :cond_25

    .line 106
    iget p2, v0, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v0, v0, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v4, 0x3f800000    # 1.0f

    invoke-static {v3, p2, v0, v4, v2}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object p2

    goto :goto_37

    .line 107
    :cond_25
    invoke-static {v3, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    int-to-float p2, p2

    iget v0, v0, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v2, 0xf

    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v0

    const/4 v2, 0x0

    invoke-static {v3, v2, p2, v0}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object p2

    .line 106
    :goto_37
    invoke-virtual {v1, p2}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/4 p2, 0x1

    .line 108
    invoke-virtual {v1, p2}, Landroid/view/View;->setClickable(Z)V

    .line 109
    new-instance p2, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/4 v0, 0x2

    invoke-direct {p2, p0, p1, v0}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v1, p2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    return-object v1
.end method

.method private todoRow(Lcom/etherealnymph/courseflow/Store$Todo;)Landroid/widget/LinearLayout;
    .registers 21

    move-object/from16 v0, p0

    move-object/from16 v1, p1

    .line 408
    iget-object v2, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 409
    iget-object v4, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v5, v4, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v6, v4, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v7, 0x3f800000    # 1.0f

    const/high16 v8, 0x41700000    # 15.0f

    invoke-static {v2, v5, v6, v7, v8}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v3, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v5, 0x41300000    # 11.0f

    .line 410
    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v8, 0x41100000    # 9.0f

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v3, v6, v9, v5, v8}, Landroid/view/View;->setPadding(IIII)V

    .line 411
    iget-boolean v5, v1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v5, :cond_3a

    const v6, 0x7f030007

    goto :goto_3d

    :cond_3a
    const v6, 0x7f03000a

    :goto_3d
    const/4 v8, 0x1

    const-wide/16 v9, 0x0

    const/4 v11, 0x0

    iget v12, v4, Lcom/etherealnymph/courseflow/Palette;->danger:I

    iget v13, v4, Lcom/etherealnymph/courseflow/Palette;->faint:I

    if-eqz v5, :cond_49

    move v5, v13

    goto :goto_62

    :cond_49
    if-nez v5, :cond_5b

    .line 456
    iget-wide v14, v1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v5, v14, v9

    if-lez v5, :cond_5b

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v16

    cmp-long v5, v14, v16

    if-gez v5, :cond_5b

    move v5, v8

    goto :goto_5c

    :cond_5b
    move v5, v11

    :goto_5c
    if-eqz v5, :cond_60

    move v5, v12

    goto :goto_62

    .line 412
    :cond_60
    iget v5, v4, Lcom/etherealnymph/courseflow/Palette;->primary:I

    :goto_62
    const/16 v14, 0x15

    .line 411
    invoke-static {v2, v6, v14, v5}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v5

    const/4 v6, 0x0

    .line 413
    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v5, v14, v15, v7, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 414
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v6

    const/high16 v7, 0x40800000    # 4.0f

    .line 415
    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    const/high16 v9, 0x41000000    # 8.0f

    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v6, v14, v15, v9, v7}, Landroid/view/View;->setPadding(IIII)V

    .line 416
    invoke-virtual {v6, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 417
    invoke-virtual {v6, v8}, Landroid/view/View;->setClickable(Z)V

    .line 418
    new-instance v5, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda3;

    invoke-direct {v5, v0, v1, v8}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/Store$Todo;I)V

    invoke-virtual {v6, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 419
    invoke-virtual {v3, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 421
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 422
    iget-object v5, v1, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 423
    iget-boolean v6, v1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v6, :cond_b4

    move v7, v13

    goto :goto_b6

    :cond_b4
    iget v7, v4, Lcom/etherealnymph/courseflow/Palette;->ink:I

    :goto_b6
    xor-int/2addr v6, v8

    const/high16 v9, 0x41580000    # 13.5f

    .line 422
    invoke-static {v2, v5, v9, v7, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    .line 424
    iget-boolean v6, v1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v6, :cond_ca

    invoke-virtual {v5}, Landroid/widget/TextView;->getPaintFlags()I

    move-result v6

    or-int/lit8 v6, v6, 0x10

    invoke-virtual {v5, v6}, Landroid/widget/TextView;->setPaintFlags(I)V

    .line 425
    :cond_ca
    invoke-virtual {v0, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 426
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    const/high16 v6, 0x40400000    # 3.0f

    .line 427
    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v5, v11, v6, v11, v11}, Landroid/view/View;->setPadding(IIII)V

    .line 428
    iget-wide v6, v1, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    const-wide/16 v9, 0x0

    cmp-long v6, v6, v9

    const/4 v7, -0x2

    if-gtz v6, :cond_ee

    iget-wide v14, v1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v6, v14, v9

    if-lez v6, :cond_ea

    goto :goto_ee

    :cond_ea
    const/high16 v9, 0x3f800000    # 1.0f

    goto/16 :goto_18c

    .line 429
    :cond_ee
    :goto_ee
    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    .line 430
    iget-wide v14, v1, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    cmp-long v14, v14, v9

    if-lez v14, :cond_10b

    const-string v14, "\u5f00\u59cb "

    invoke-virtual {v6, v14}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-wide v14, v1, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    invoke-static {v14, v15}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object v14

    invoke-static {v14}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object v14

    invoke-virtual {v6, v14}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 431
    :cond_10b
    iget-wide v14, v1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v14, v14, v9

    const-string v9, "  \u00b7  "

    if-lez v14, :cond_12e

    .line 432
    invoke-virtual {v6}, Ljava/lang/StringBuilder;->length()I

    move-result v10

    if-lez v10, :cond_11c

    invoke-virtual {v6, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :cond_11c
    const-string v10, "\u622a\u6b62 "

    .line 433
    invoke-virtual {v6, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-wide v14, v1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    invoke-static {v14, v15}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object v10

    invoke-static {v10}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object v10

    invoke-virtual {v6, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 435
    :cond_12e
    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    .line 456
    iget-boolean v10, v1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez v10, :cond_148

    iget-wide v14, v1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-wide/16 v17, 0x0

    cmp-long v10, v14, v17

    if-lez v10, :cond_148

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v17

    cmp-long v10, v14, v17

    if-gez v10, :cond_148

    move v10, v8

    goto :goto_149

    :cond_148
    move v10, v11

    :goto_149
    if-eqz v10, :cond_14c

    goto :goto_14d

    :cond_14c
    move v12, v13

    :goto_14d
    const/high16 v10, 0x41280000    # 10.5f

    .line 435
    invoke-static {v2, v6, v10, v12, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    .line 437
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 438
    iget-object v6, v1, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    if-eqz v6, :cond_ea

    invoke-virtual {v6}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-nez v6, :cond_ea

    .line 439
    iget-object v6, v1, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    invoke-static {v6}, Lcom/etherealnymph/courseflow/WeekSpec;->stripForPreview(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    new-instance v12, Ljava/lang/StringBuilder;

    invoke-direct {v12, v9}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v12, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    invoke-static {v2, v6, v10, v13, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    .line 440
    invoke-virtual {v6, v8}, Landroid/widget/TextView;->setMaxLines(I)V

    .line 441
    sget-object v8, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    invoke-virtual {v6, v8}, Landroid/widget/TextView;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)V

    .line 442
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x3f800000    # 1.0f

    invoke-direct {v8, v11, v7, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v5, v6, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 446
    :goto_18c
    invoke-virtual {v0, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 447
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v5, v11, v7, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v0, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 449
    iget v0, v1, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    if-lez v0, :cond_1b0

    iget-boolean v1, v1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez v1, :cond_1b0

    const/4 v1, 0x2

    if-lt v0, v1, :cond_1a5

    const-string v0, "\u91cd\u8981"

    goto :goto_1a7

    :cond_1a5
    const-string v0, "\u4f18\u5148"

    .line 450
    :goto_1a7
    iget v1, v4, Lcom/etherealnymph/courseflow/Palette;->accent:I

    invoke-static {v2, v0, v1, v4}, Lcom/etherealnymph/courseflow/Ui;->pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    invoke-virtual {v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_1b0
    return-object v3
.end method

.method private toggle(Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 4

    .line 460
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    xor-int/lit8 v0, v0, 0x1

    iput-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v0, :cond_d

    .line 461
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    goto :goto_f

    :cond_d
    const-wide/16 v0, 0x0

    :goto_f
    iput-wide v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    .line 462
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 463
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v0, :cond_20

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    goto :goto_23

    .line 464
    :cond_20
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Todo;)V

    .line 465
    :goto_23
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method


# virtual methods
.method public final build()Landroid/view/View;
    .registers 27

    move-object/from16 v0, p0

    .line 53
    iget-object v1, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 54
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/high16 v4, 0x41900000    # 18.0f

    .line 55
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v6, 0x40400000    # 3.0f

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v7, 0x0

    invoke-virtual {v3, v5, v6, v4, v7}, Landroid/view/View;->setPadding(IIII)V

    .line 56
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v5, -0x1

    const/4 v6, -0x2

    invoke-direct {v4, v5, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 59
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 60
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    const-string v9, "\u65e5\u7a0b"

    .line 61
    iget-object v10, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v1, v9, v10}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v9

    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 62
    iget-boolean v9, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMode:Z

    if-eqz v9, :cond_44

    iget-object v11, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMonday:Ljava/time/LocalDate;

    goto :goto_46

    :cond_44
    iget-object v11, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    .line 63
    :goto_46
    iget-object v12, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->termStart:Ljava/time/LocalDate;

    if-nez v12, :cond_4c

    move v11, v7

    goto :goto_50

    :cond_4c
    invoke-static {v12, v11}, Lcom/etherealnymph/courseflow/Dates;->weekOf(Ljava/time/LocalDate;Ljava/time/LocalDate;)I

    move-result v11

    :goto_50
    if-lez v11, :cond_66

    .line 64
    new-instance v12, Ljava/lang/StringBuilder;

    const-string v13, "\u7b2c "

    invoke-direct {v12, v13}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v12, v11}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v11, " \u5468"

    invoke-virtual {v12, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v11

    goto :goto_68

    :cond_66
    const-string v11, "\u5b66\u671f\u524d"

    :goto_68
    if-eqz v9, :cond_6d

    .line 66
    iget-object v12, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMonday:Ljava/time/LocalDate;

    goto :goto_73

    :cond_6d
    iget-object v12, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-static {v12}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v12

    :goto_73
    invoke-static {v12}, Lcom/etherealnymph/courseflow/Dates;->weekRange(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v12

    const-string v13, "  \u00b7  "

    .line 0
    invoke-static {v11, v13, v12}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v11

    const/high16 v12, 0x41280000    # 10.5f

    .line 65
    iget v13, v10, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v1, v11, v12, v13, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v11

    const/high16 v12, 0x40000000    # 2.0f

    .line 68
    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-virtual {v11, v7, v12, v7, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 69
    invoke-virtual {v8, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 70
    new-instance v11, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x3f800000    # 1.0f

    invoke-direct {v11, v7, v6, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v4, v8, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v8, 0x7f03001a

    .line 71
    iget v11, v10, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/4 v14, 0x1

    invoke-static {v1, v8, v11, v10, v14}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v8

    const-string v14, "\u6dfb\u52a0\u5f85\u529e"

    .line 72
    invoke-virtual {v8, v14}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 73
    new-instance v14, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    invoke-direct {v14, v0, v7}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v8, v14}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 74
    invoke-virtual {v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 75
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v8, v5, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 93
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 94
    iget v5, v10, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const/high16 v6, 0x41600000    # 14.0f

    invoke-static {v1, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v5, 0x40800000    # 4.0f

    .line 95
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-virtual {v4, v6, v8, v14, v15}, Landroid/view/View;->setPadding(IIII)V

    xor-int/lit8 v6, v9, 0x1

    const-string v8, "\u65e5\u89c6\u56fe"

    .line 96
    invoke-direct {v0, v8, v6}, Lcom/etherealnymph/courseflow/AgendaScreen;->segmentButton(Ljava/lang/String;Z)Landroid/widget/TextView;

    move-result-object v6

    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v14, 0x42100000    # 36.0f

    .line 97
    invoke-static {v1, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-direct {v8, v7, v15, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 96
    invoke-virtual {v4, v6, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v6, "\u5468\u89c6\u56fe"

    .line 98
    invoke-direct {v0, v6, v9}, Lcom/etherealnymph/courseflow/AgendaScreen;->segmentButton(Ljava/lang/String;Z)Landroid/widget/TextView;

    move-result-object v6

    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    .line 99
    invoke-static {v1, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-direct {v8, v7, v14, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 98
    invoke-virtual {v4, v6, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 85
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x1

    const/4 v12, -0x2

    invoke-direct {v6, v8, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v8, 0x40e00000    # 7.0f

    .line 87
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    iput v8, v6, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    const/high16 v8, 0x40000000    # 2.0f

    .line 88
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    iput v8, v6, Landroid/widget/LinearLayout$LayoutParams;->bottomMargin:I

    .line 78
    invoke-virtual {v3, v4, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 117
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;

    move-result-object v3

    .line 118
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const/high16 v6, 0x41900000    # 18.0f

    .line 119
    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v12, 0x41c00000    # 24.0f

    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-virtual {v4, v8, v5, v6, v12}, Landroid/view/View;->setPadding(IIII)V

    .line 120
    invoke-virtual {v3, v4}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 121
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result v5

    const/high16 v6, 0x41200000    # 10.0f

    const/high16 v8, 0x41400000    # 12.0f

    if-nez v5, :cond_1bf

    .line 137
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 138
    iget v12, v10, Lcom/etherealnymph/courseflow/Palette;->accentSoft:I

    const/high16 v14, 0x41600000    # 14.0f

    invoke-static {v1, v12, v14}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v12

    invoke-virtual {v5, v12}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 139
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v5, v12, v14, v8, v6}, Landroid/view/View;->setPadding(IIII)V

    const/16 v6, 0x12

    .line 140
    iget v8, v10, Lcom/etherealnymph/courseflow/Palette;->accent:I

    const v12, 0x7f030005

    invoke-static {v1, v12, v6, v8}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v6

    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v6, "\u5f85\u529e\u63d0\u9192\u8fd8\u672a\u5f00\u542f\uff0c\u5230\u70b9\u4e0d\u4f1a\u5f39\u7a97\u3002"

    const/high16 v8, 0x41380000    # 11.5f

    .line 141
    invoke-static {v1, v6, v8, v13, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    const/high16 v8, 0x41000000    # 8.0f

    .line 142
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v6, v12, v7, v8, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    const/high16 v8, 0x3f800000    # 1.0f

    const/4 v12, -0x2

    .line 0
    invoke-static {v7, v12, v8, v5, v6}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v6, "\u5f00\u542f"

    .line 145
    iget v7, v10, Lcom/etherealnymph/courseflow/Palette;->accent:I

    invoke-static {v1, v6, v7}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v6

    .line 146
    new-instance v7, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/4 v8, 0x1

    invoke-direct {v7, v0, v8}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v6, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 147
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 130
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x1

    invoke-direct {v6, v7, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v7, 0x41400000    # 12.0f

    .line 132
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    iput v7, v6, Landroid/widget/LinearLayout$LayoutParams;->bottomMargin:I

    .line 122
    invoke-virtual {v4, v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    :cond_1bf
    iget v5, v10, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v6, v10, Lcom/etherealnymph/courseflow/Palette;->faint:I

    if-eqz v9, :cond_54b

    .line 471
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    .line 472
    iget v8, v10, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v9, 0x41700000    # 15.0f

    const/high16 v12, 0x3f800000    # 1.0f

    invoke-static {v1, v5, v8, v12, v9}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v8

    invoke-virtual {v7, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v8, 0x40400000    # 3.0f

    .line 473
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v7, v9, v12, v14, v8}, Landroid/view/View;->setPadding(IIII)V

    const v8, 0x7f030008

    const/4 v9, 0x0

    .line 474
    invoke-static {v1, v8, v13, v10, v9}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v8

    const-string v9, "\u4e0a\u4e00\u5468"

    .line 475
    invoke-virtual {v8, v9}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 476
    new-instance v9, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/4 v12, 0x4

    invoke-direct {v9, v0, v12}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v8, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 480
    invoke-virtual {v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 481
    iget-object v8, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMonday:Ljava/time/LocalDate;

    invoke-static {v8}, Lcom/etherealnymph/courseflow/Dates;->weekRange(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v8

    iget v9, v10, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/high16 v12, 0x41400000    # 12.0f

    const/4 v14, 0x1

    invoke-static {v1, v8, v12, v9, v14}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/16 v9, 0x11

    .line 482
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setGravity(I)V

    .line 483
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x3f800000    # 1.0f

    const/4 v14, 0x0

    const/4 v15, -0x2

    invoke-direct {v9, v14, v15, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v7, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v8, 0x7f030009

    .line 484
    invoke-static {v1, v8, v13, v10, v14}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v8

    const-string v9, "\u4e0b\u4e00\u5468"

    .line 485
    invoke-virtual {v8, v9}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 486
    new-instance v9, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/4 v12, 0x5

    invoke-direct {v9, v0, v12}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v8, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 490
    invoke-virtual {v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 491
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v9, -0x1

    const/4 v12, -0x2

    invoke-direct {v8, v9, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v4, v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 496
    new-instance v7, Ljava/util/ArrayList;

    const/4 v8, 0x7

    invoke-direct {v7, v8}, Ljava/util/ArrayList;-><init>(I)V

    const/4 v9, 0x0

    const/4 v12, 0x0

    :goto_24e
    if-ge v9, v8, :cond_4ca

    .line 498
    iget-object v8, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMonday:Ljava/time/LocalDate;

    move-object v15, v2

    move-object/from16 v16, v3

    int-to-long v2, v9

    invoke-virtual {v8, v2, v3}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v2

    .line 499
    invoke-direct {v0, v2}, Lcom/etherealnymph/courseflow/AgendaScreen;->occurrences(Ljava/time/LocalDate;)Ljava/util/ArrayList;

    move-result-object v3

    .line 500
    iget-object v8, v0, Lcom/etherealnymph/courseflow/AgendaScreen;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {v8, v2}, Lcom/etherealnymph/courseflow/Store;->todosOn(Ljava/time/LocalDate;)Ljava/util/ArrayList;

    move-result-object v8

    .line 501
    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v17

    add-int v12, v17, v12

    .line 502
    invoke-virtual {v8}, Ljava/util/ArrayList;->size()I

    move-result v17

    add-int v14, v17, v14

    move/from16 v17, v12

    .line 530
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v12

    invoke-virtual {v2, v12}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v12

    move/from16 v18, v14

    .line 531
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v14

    if-eqz v12, :cond_289

    move-object/from16 v19, v15

    .line 532
    iget v15, v10, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    move/from16 v20, v5

    goto :goto_28e

    :cond_289
    move-object/from16 v19, v15

    move v15, v5

    move/from16 v20, v15

    :goto_28e
    iget v5, v10, Lcom/etherealnymph/courseflow/Palette;->line:I

    move-object/from16 v21, v4

    const/high16 v4, 0x3f800000    # 1.0f

    move/from16 v22, v9

    const/high16 v9, 0x41900000    # 18.0f

    invoke-static {v1, v15, v5, v4, v9}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v14, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v4, 0x41400000    # 12.0f

    .line 533
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v9, 0x41300000    # 11.0f

    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v14, v5, v9, v15, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 535
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 536
    invoke-virtual {v2}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result v5

    new-instance v9, Ljava/lang/StringBuilder;

    invoke-direct {v9}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v5, "\u65e5"

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    iget v9, v10, Lcom/etherealnymph/courseflow/Palette;->ink:I

    move-object/from16 v23, v7

    if-eqz v12, :cond_2d7

    move v15, v11

    goto :goto_2d8

    :cond_2d7
    move v15, v9

    :goto_2d8
    const/high16 v7, 0x41980000    # 19.0f

    const/4 v0, 0x1

    invoke-static {v1, v5, v7, v15, v0}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    const/high16 v7, 0x42300000    # 44.0f

    .line 538
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v5, v7}, Landroid/widget/TextView;->setMinWidth(I)V

    .line 539
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 540
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 42
    invoke-virtual {v2}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v7

    invoke-virtual {v7}, Ljava/time/DayOfWeek;->getValue()I

    move-result v7

    .line 541
    invoke-static {v7}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v7

    const/high16 v15, 0x41380000    # 11.5f

    invoke-static {v1, v7, v15, v13, v0}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    invoke-virtual {v5, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 542
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    const/4 v7, 0x0

    .line 111
    invoke-static {v1, v0, v15, v6, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    .line 542
    invoke-virtual {v5, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 543
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v15, 0x3f800000    # 1.0f

    move/from16 v24, v13

    const/4 v13, -0x2

    invoke-direct {v0, v7, v13, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v4, v5, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    if-eqz v12, :cond_328

    const-string v0, "\u4eca\u5929"

    .line 545
    invoke-static {v1, v0, v11, v10}, Lcom/etherealnymph/courseflow/Ui;->pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    invoke-virtual {v4, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 546
    :cond_328
    invoke-virtual {v14, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 548
    invoke-virtual {v3}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_352

    invoke-virtual {v8}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_352

    const-string v0, "\u6ca1\u6709\u5b89\u6392"

    const/high16 v2, 0x41380000    # 11.5f

    const/4 v3, 0x0

    .line 549
    invoke-static {v1, v0, v2, v6, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v2, 0x41100000    # 9.0f

    .line 550
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v3, v2, v3, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 551
    invoke-virtual {v14, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    move-object/from16 v13, p0

    :cond_34e
    move-object/from16 v0, v23

    goto/16 :goto_4b2

    .line 554
    :cond_352
    invoke-virtual {v3}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_356
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_411

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;

    .line 555
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const/high16 v5, 0x41000000    # 8.0f

    .line 556
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/4 v7, 0x0

    invoke-virtual {v4, v7, v5, v7, v7}, Landroid/view/View;->setPadding(IIII)V

    .line 557
    iget-object v5, v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->startSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v5}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_37d

    const-string v5, ""

    goto :goto_389

    .line 558
    :cond_37d
    iget-object v5, v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->startSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v5, v7}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    :goto_389
    const/high16 v12, 0x41300000    # 11.0f

    .line 557
    invoke-static {v1, v5, v12, v6, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    const/high16 v7, 0x42200000    # 40.0f

    .line 560
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v5, v7}, Landroid/widget/TextView;->setMinWidth(I)V

    .line 561
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 562
    new-instance v5, Landroid/view/View;

    invoke-direct {v5, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 563
    iget-object v7, v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget v7, v7, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    const/high16 v12, 0x40400000    # 3.0f

    invoke-static {v1, v7, v12}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v7

    invoke-virtual {v5, v7}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 564
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x40c00000    # 6.0f

    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-direct {v7, v13, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v12, 0x41000000    # 8.0f

    .line 565
    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    iput v12, v7, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 566
    invoke-virtual {v4, v5, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 567
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 568
    iget-object v7, v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v7, v7, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    const/high16 v12, 0x41480000    # 12.5f

    const/4 v13, 0x1

    invoke-static {v1, v7, v12, v9, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    invoke-virtual {v5, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 569
    iget-object v7, v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v12, v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->session:Lcom/etherealnymph/courseflow/Store$Session;

    invoke-static {v7, v12}, Lcom/etherealnymph/courseflow/Store;->effectiveLocation(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v7

    .line 570
    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v12

    if-nez v12, :cond_3f2

    const/high16 v12, 0x41200000    # 10.0f

    const/4 v13, 0x0

    invoke-static {v1, v7, v12, v6, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    invoke-virtual {v5, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_3f3

    :cond_3f2
    const/4 v13, 0x0

    .line 571
    :goto_3f3
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x3f800000    # 1.0f

    const/4 v15, -0x2

    invoke-direct {v7, v13, v15, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v4, v5, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/4 v5, 0x1

    .line 573
    invoke-virtual {v4, v5}, Landroid/view/View;->setClickable(Z)V

    .line 574
    new-instance v7, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    move-object/from16 v13, p0

    invoke-direct {v7, v13, v3, v2, v5}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v4, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 575
    invoke-virtual {v14, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto/16 :goto_356

    :cond_411
    move-object/from16 v13, p0

    .line 577
    invoke-virtual {v8}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_417
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_34e

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 578
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/high16 v4, 0x40e00000    # 7.0f

    .line 579
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v5, 0x0

    invoke-virtual {v3, v5, v4, v5, v5}, Landroid/view/View;->setPadding(IIII)V

    .line 580
    iget-boolean v4, v2, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v4, :cond_439

    const v5, 0x7f030007

    goto :goto_43c

    :cond_439
    const v5, 0x7f03000a

    :goto_43c
    if-eqz v4, :cond_440

    move v4, v6

    goto :goto_441

    :cond_440
    move v4, v11

    :goto_441
    const/16 v7, 0x11

    invoke-static {v1, v5, v7, v4}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v4

    .line 582
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 583
    invoke-virtual {v5, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v4, 0x40000000    # 2.0f

    .line 584
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    const/high16 v8, 0x41100000    # 9.0f

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v9, 0x0

    invoke-virtual {v5, v9, v7, v8, v4}, Landroid/view/View;->setPadding(IIII)V

    const/4 v4, 0x1

    .line 585
    invoke-virtual {v5, v4}, Landroid/view/View;->setClickable(Z)V

    .line 586
    new-instance v4, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda3;

    invoke-direct {v4, v13, v2, v9}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/Store$Todo;I)V

    invoke-virtual {v5, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 587
    invoke-virtual {v3, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 588
    iget-object v4, v2, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 589
    iget-boolean v5, v2, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v5, :cond_479

    move v5, v6

    goto :goto_47b

    :cond_479
    move/from16 v5, v24

    :goto_47b
    const/high16 v7, 0x41400000    # 12.0f

    .line 588
    invoke-static {v1, v4, v7, v5, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    .line 590
    iget-boolean v5, v2, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v5, :cond_48e

    invoke-virtual {v4}, Landroid/widget/TextView;->getPaintFlags()I

    move-result v5

    or-int/lit8 v5, v5, 0x10

    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setPaintFlags(I)V

    :cond_48e
    const/high16 v5, 0x3f800000    # 1.0f

    const/4 v7, -0x2

    .line 0
    invoke-static {v9, v7, v5, v3, v4}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    .line 593
    iget-wide v4, v2, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-wide/16 v7, 0x0

    cmp-long v2, v4, v7

    if-lez v2, :cond_4ad

    invoke-static {v4, v5}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object v2

    const/high16 v4, 0x41380000    # 11.5f

    .line 111
    invoke-static {v1, v2, v4, v6, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    .line 593
    invoke-virtual {v3, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 594
    :cond_4ad
    invoke-virtual {v14, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto/16 :goto_417

    .line 503
    :goto_4b2
    invoke-virtual {v0, v14}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v9, v22, 0x1

    const/4 v8, 0x7

    move-object v7, v0

    move-object v0, v13

    move-object/from16 v3, v16

    move/from16 v12, v17

    move/from16 v14, v18

    move-object/from16 v2, v19

    move/from16 v5, v20

    move-object/from16 v4, v21

    move/from16 v13, v24

    goto/16 :goto_24e

    :cond_4ca
    move-object v13, v0

    move-object/from16 v19, v2

    move-object/from16 v16, v3

    move-object/from16 v21, v4

    move-object v0, v7

    .line 505
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x41400000    # 12.0f

    .line 506
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v4, 0x40800000    # 4.0f

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v5, 0x0

    invoke-virtual {v2, v5, v3, v5, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 507
    new-instance v3, Ljava/lang/StringBuilder;

    const-string v4, "\u672c\u5468 "

    invoke-direct {v3, v4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3, v12}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v4, " \u8282\u8bfe  \u00b7  "

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v14}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v4, " \u9879\u5f85\u529e"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    const/high16 v4, 0x41380000    # 11.5f

    .line 111
    invoke-static {v1, v3, v4, v6, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/high16 v4, 0x3f800000    # 1.0f

    const/4 v6, -0x2

    .line 0
    invoke-static {v5, v6, v4, v2, v3}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    .line 509
    iget v3, v1, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    if-eqz v3, :cond_523

    const-string v3, "\u56de\u5230\u672c\u5468"

    .line 510
    invoke-static {v1, v3, v11}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v3

    .line 511
    new-instance v4, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/4 v5, 0x6

    invoke-direct {v4, v13, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 515
    invoke-virtual {v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_523
    move-object/from16 v3, v21

    .line 517
    invoke-virtual {v3, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 519
    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_52c
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_b7e

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/view/View;

    .line 523
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v5, -0x1

    const/4 v6, -0x2

    invoke-direct {v4, v5, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v5, 0x41200000    # 10.0f

    .line 525
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    iput v5, v4, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 519
    invoke-virtual {v3, v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto :goto_52c

    :cond_54b
    move-object/from16 v19, v2

    move-object/from16 v16, v3

    move-object v3, v4

    move/from16 v20, v5

    move/from16 v24, v13

    move-object v13, v0

    .line 243
    iget-object v0, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v0

    .line 244
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 245
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const v5, 0x7f030008

    const/4 v7, 0x0

    move/from16 v8, v24

    .line 246
    invoke-static {v1, v5, v8, v10, v7}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v5

    const-string v7, "\u4e0a\u4e00\u5468"

    .line 247
    invoke-virtual {v5, v7}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 248
    new-instance v7, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/4 v9, 0x7

    invoke-direct {v7, v13, v9}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v5, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 252
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 253
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->weekRange(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v5

    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v7, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v5, "  \u25be"

    invoke-virtual {v7, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    const/high16 v7, 0x41300000    # 11.0f

    const/4 v9, 0x1

    invoke-static {v1, v5, v7, v8, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    const/16 v7, 0x11

    .line 254
    invoke-virtual {v5, v7}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v7, 0x41100000    # 9.0f

    .line 255
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v7, v7

    const/16 v9, 0x14

    .line 256
    invoke-static {v11, v9}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v9

    const/4 v12, 0x0

    .line 255
    invoke-static {v1, v12, v7, v9}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v7

    invoke-virtual {v5, v7}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const-string v7, "\u6253\u5f00\u65e5\u5386"

    .line 257
    invoke-virtual {v5, v7}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 258
    new-instance v7, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/16 v9, 0x8

    invoke-direct {v7, v13, v9}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v5, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 263
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x42100000    # 36.0f

    .line 264
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v14, 0x3f800000    # 1.0f

    invoke-direct {v7, v12, v9, v14}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 263
    invoke-virtual {v4, v5, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v5, 0x7f030009

    .line 265
    invoke-static {v1, v5, v8, v10, v12}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v5

    const-string v7, "\u4e0b\u4e00\u5468"

    .line 266
    invoke-virtual {v5, v7}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 267
    new-instance v7, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/16 v9, 0x9

    invoke-direct {v7, v13, v9}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v5, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 271
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 272
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 274
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const/4 v5, 0x0

    :goto_5f4
    iget v7, v10, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v9, 0x7

    if-ge v5, v9, :cond_70c

    int-to-long v14, v5

    .line 276
    invoke-virtual {v0, v14, v15}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v9

    .line 277
    iget-object v12, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-virtual {v9, v12}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v12

    .line 278
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v14

    invoke-virtual {v9, v14}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v14

    .line 279
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v15

    move-object/from16 v17, v0

    const/16 v0, 0x11

    .line 280
    invoke-virtual {v15, v0}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v0, 0x40e00000    # 7.0f

    move/from16 v24, v8

    .line 281
    invoke-static {v1, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    move/from16 v18, v6

    const/4 v6, 0x0

    invoke-virtual {v15, v6, v8, v6, v0}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v0, 0x41500000    # 13.0f

    if-eqz v12, :cond_632

    .line 282
    invoke-static {v1, v11, v0}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v0

    goto :goto_641

    .line 283
    :cond_632
    invoke-static {v1, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    const/16 v8, 0xe

    invoke-static {v7, v8}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v8

    invoke-static {v1, v6, v0, v8}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v0

    .line 282
    :goto_641
    invoke-virtual {v15, v0}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    add-int/lit8 v0, v5, 0x1

    .line 284
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->weekShort(I)Ljava/lang/String;

    move-result-object v6

    iget v8, v10, Lcom/etherealnymph/courseflow/Palette;->onPrimary:I

    if-eqz v12, :cond_659

    move/from16 v21, v0

    const/16 v0, 0xd2

    .line 285
    invoke-static {v8, v0}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v0

    move/from16 v22, v8

    goto :goto_65f

    :cond_659
    move/from16 v21, v0

    move/from16 v22, v8

    move/from16 v0, v18

    :goto_65f
    const/high16 v8, 0x41200000    # 10.0f

    move-object/from16 v23, v10

    const/4 v10, 0x1

    .line 284
    invoke-static {v1, v6, v8, v0, v10}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/16 v6, 0x11

    .line 286
    invoke-virtual {v0, v6}, Landroid/widget/TextView;->setGravity(I)V

    .line 287
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x1

    const/4 v10, -0x2

    invoke-direct {v6, v8, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v6}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 289
    invoke-virtual {v15, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 290
    invoke-virtual {v9}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result v0

    invoke-static {v0}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v0

    if-eqz v12, :cond_687

    move/from16 v7, v22

    goto :goto_68a

    :cond_687
    if-eqz v14, :cond_68a

    move v7, v11

    :cond_68a
    :goto_68a
    const/high16 v6, 0x41800000    # 16.0f

    invoke-static {v1, v0, v6, v7, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/16 v6, 0x11

    .line 292
    invoke-virtual {v0, v6}, Landroid/widget/TextView;->setGravity(I)V

    .line 293
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x1

    const/4 v8, -0x2

    invoke-direct {v6, v7, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v6}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    const/high16 v6, 0x40400000    # 3.0f

    .line 295
    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/4 v7, 0x0

    invoke-virtual {v0, v7, v6, v7, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 296
    invoke-virtual {v15, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    if-eqz v14, :cond_6da

    .line 298
    new-instance v0, Landroid/view/View;

    invoke-direct {v0, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    if-eqz v12, :cond_6b8

    move/from16 v8, v22

    goto :goto_6b9

    :cond_6b8
    move v8, v11

    :goto_6b9
    const/high16 v6, 0x40000000    # 2.0f

    .line 299
    invoke-static {v1, v8, v6}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v6

    invoke-virtual {v0, v6}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 300
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v7, 0x40400000    # 3.0f

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-direct {v6, v8, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 301
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    iput v7, v6, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 302
    invoke-virtual {v15, v0, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 304
    :cond_6da
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v6, 0x3f800000    # 1.0f

    const/4 v7, 0x0

    const/4 v8, -0x2

    invoke-direct {v0, v7, v8, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/4 v6, 0x6

    if-ne v5, v6, :cond_6e8

    const/4 v5, 0x0

    goto :goto_6ea

    :cond_6e8
    const/high16 v5, 0x40400000    # 3.0f

    .line 306
    :goto_6ea
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    iput v5, v0, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 307
    invoke-virtual {v4, v15, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/4 v0, 0x1

    .line 308
    invoke-virtual {v15, v0}, Landroid/view/View;->setClickable(Z)V

    .line 309
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/4 v5, 0x3

    invoke-direct {v0, v13, v9, v5}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v15, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    move-object/from16 v0, v17

    move/from16 v6, v18

    move/from16 v5, v21

    move-object/from16 v10, v23

    move/from16 v8, v24

    goto/16 :goto_5f4

    :cond_70c
    move/from16 v18, v6

    move/from16 v24, v8

    move-object/from16 v23, v10

    .line 314
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 315
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    const/4 v5, -0x2

    invoke-direct {v0, v4, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v6, 0x40000000    # 2.0f

    .line 317
    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    iput v6, v0, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 318
    invoke-virtual {v2, v0}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 154
    invoke-virtual {v3, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 156
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/high16 v2, 0x41900000    # 18.0f

    .line 157
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v6, 0x0

    invoke-virtual {v0, v6, v2, v6, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 158
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v2, v4, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v2}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 160
    iget-object v2, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v4

    invoke-virtual {v2, v4}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_769

    .line 161
    iget-object v4, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    .line 42
    invoke-virtual {v4}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v4

    invoke-virtual {v4}, Ljava/time/DayOfWeek;->getValue()I

    move-result v4

    .line 161
    invoke-static {v4}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v4

    new-instance v5, Ljava/lang/StringBuilder;

    const-string v6, "\u4eca\u5929 \u00b7 "

    invoke-direct {v5, v6}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    goto :goto_783

    .line 162
    :cond_769
    iget-object v4, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v4

    iget-object v5, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    .line 42
    invoke-virtual {v5}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v5

    invoke-virtual {v5}, Ljava/time/DayOfWeek;->getValue()I

    move-result v5

    .line 162
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Dates;->weekFull(I)Ljava/lang/String;

    move-result-object v5

    const-string v6, " \u00b7 "

    .line 0
    invoke-static {v4, v6, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    :goto_783
    const/high16 v5, 0x41a80000    # 21.0f

    const/4 v6, 0x1

    .line 161
    invoke-static {v1, v4, v5, v7, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/high16 v5, 0x3f800000    # 1.0f

    const/4 v6, 0x0

    const/4 v8, -0x2

    .line 0
    invoke-static {v6, v8, v5, v0, v4}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    if-nez v2, :cond_7a5

    const-string v2, "\u4eca\u5929"

    .line 167
    invoke-static {v1, v2, v11}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v2

    .line 168
    new-instance v4, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/4 v5, 0x2

    invoke-direct {v4, v13, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v2, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 172
    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 174
    :cond_7a5
    invoke-virtual {v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 175
    iget-object v0, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->termStart:Ljava/time/LocalDate;

    if-nez v0, :cond_7ae

    const/4 v0, 0x1

    goto :goto_7b4

    :cond_7ae
    iget-object v2, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-static {v0, v2}, Lcom/etherealnymph/courseflow/Dates;->weekOf(Ljava/time/LocalDate;Ljava/time/LocalDate;)I

    move-result v0

    .line 176
    :goto_7b4
    iget-object v2, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-virtual {v2}, Ljava/time/LocalDate;->getYear()I

    move-result v2

    if-lez v0, :cond_7d0

    .line 177
    new-instance v4, Ljava/lang/StringBuilder;

    const-string v5, "\u7b2c "

    invoke-direct {v4, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, " \u5468"

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_7d2

    :cond_7d0
    const-string v0, "\u5b66\u671f\u524d"

    :goto_7d2
    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v2, "\u5e74 \u00b7 "

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    const/high16 v2, 0x41380000    # 11.5f

    const/4 v4, 0x0

    move/from16 v5, v18

    .line 176
    invoke-static {v1, v0, v2, v5, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v2, 0x40800000    # 4.0f

    .line 178
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v4, v2, v4, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 179
    invoke-virtual {v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 181
    iget-object v0, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-direct {v13, v0}, Lcom/etherealnymph/courseflow/AgendaScreen;->occurrences(Ljava/time/LocalDate;)Ljava/util/ArrayList;

    move-result-object v0

    .line 182
    iget-object v2, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    iget-object v4, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {v4, v2}, Lcom/etherealnymph/courseflow/Store;->todosOn(Ljava/time/LocalDate;)Ljava/util/ArrayList;

    move-result-object v2

    .line 183
    new-instance v6, Ljava/util/ArrayList;

    invoke-direct {v6}, Ljava/util/ArrayList;-><init>()V

    .line 184
    iget-object v8, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v9

    invoke-virtual {v8, v9}, Ljava/time/LocalDate;->isAfter(Ljava/time/chrono/ChronoLocalDate;)Z

    move-result v8

    if-nez v8, :cond_826

    iget-object v8, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v9

    invoke-virtual {v8, v9}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v8

    if-eqz v8, :cond_866

    .line 185
    :cond_826
    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v4

    :cond_82e
    :goto_82e
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z

    move-result v8

    if-eqz v8, :cond_866

    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v8

    check-cast v8, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 186
    iget-boolean v9, v8, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez v9, :cond_82e

    iget-wide v9, v8, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-wide/16 v14, 0x0

    cmp-long v12, v9, v14

    if-lez v12, :cond_82e

    invoke-static {v9, v10}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object v9

    iget-object v10, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->selectedDate:Ljava/time/LocalDate;

    invoke-virtual {v9, v10}, Ljava/time/LocalDate;->isBefore(Ljava/time/chrono/ChronoLocalDate;)Z

    move-result v9

    if-eqz v9, :cond_82e

    iget-wide v9, v8, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    .line 187
    invoke-static {v9, v10}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object v9

    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v10

    invoke-virtual {v9, v10}, Ljava/time/LocalDate;->isBefore(Ljava/time/chrono/ChronoLocalDate;)Z

    move-result v9

    if-eqz v9, :cond_82e

    .line 188
    invoke-virtual {v6, v8}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_82e

    .line 193
    :cond_866
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 194
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v9, -0x1

    const/4 v10, -0x2

    invoke-direct {v8, v9, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v9, 0x41b00000    # 22.0f

    .line 196
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    iput v9, v8, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 197
    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v9

    new-instance v10, Ljava/lang/StringBuilder;

    invoke-direct {v10}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v10, v9}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v9, " \u8282"

    invoke-virtual {v10, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v10}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9

    .line 323
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v10

    const-string v12, "\u8bfe\u7a0b"

    move-object/from16 v14, v23

    .line 324
    invoke-static {v1, v12, v14}, Lcom/etherealnymph/courseflow/Ui;->section(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v12

    const/high16 v15, 0x3f800000    # 1.0f

    move-object/from16 v17, v2

    const/4 v2, 0x0

    move-object/from16 v18, v6

    const/4 v6, -0x2

    .line 0
    invoke-static {v2, v6, v15, v10, v12}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const/high16 v12, 0x41380000    # 11.5f

    .line 111
    invoke-static {v1, v9, v12, v5, v2}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    .line 326
    invoke-virtual {v10, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 197
    invoke-virtual {v3, v10, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 198
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x1

    invoke-direct {v2, v8, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v4, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 200
    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_8d3

    const-string v0, "\u4eca\u5929\u6ca1\u6709\u8bfe"

    const-string v2, "\u7559\u4e00\u70b9\u7a7a\u767d\uff0c\u4e5f\u5f88\u597d\u3002"

    .line 201
    invoke-direct {v13, v0, v2}, Lcom/etherealnymph/courseflow/AgendaScreen;->emptyRow(Ljava/lang/String;Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_8cb
    move-object/from16 v22, v3

    move/from16 v25, v11

    move-object/from16 v24, v14

    goto/16 :goto_aba

    :cond_8d3
    const/4 v2, 0x0

    .line 203
    :goto_8d4
    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v6

    if-ge v2, v6, :cond_8cb

    .line 204
    invoke-virtual {v0, v2}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;

    .line 345
    iget-object v8, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->startSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    .line 346
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v9

    const/high16 v10, 0x41880000    # 17.0f

    .line 347
    iget v12, v14, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v15, 0x3f800000    # 1.0f

    move-object/from16 v21, v0

    move/from16 v0, v20

    invoke-static {v1, v0, v12, v15, v10}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v10

    invoke-virtual {v9, v10}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v10, 0x41400000    # 12.0f

    .line 348
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v9, v12, v15, v0, v10}, Landroid/view/View;->setPadding(IIII)V

    const v0, 0x3ecccccd    # 0.4f

    .line 349
    invoke-static {v1, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    invoke-virtual {v9, v0}, Landroid/view/View;->setElevation(F)V

    .line 351
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/4 v10, 0x1

    .line 352
    invoke-virtual {v0, v10}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v10, 0x424c0000    # 51.0f

    .line 353
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v0, v10}, Landroid/view/View;->setMinimumWidth(I)V

    .line 354
    iget-object v10, v8, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v10}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v10

    const-string v12, ""

    if-eqz v10, :cond_934

    move-object v10, v12

    goto :goto_93f

    :cond_934
    iget-object v10, v8, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    const/4 v15, 0x0

    invoke-virtual {v10, v15}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v10, v10, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    .line 355
    :goto_93f
    iget-object v15, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->endSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v15, v15, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v15}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v15

    if-eqz v15, :cond_94b

    const/4 v15, 0x1

    goto :goto_961

    .line 356
    :cond_94b
    iget-object v12, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->endSlot:Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v12, v12, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v12}, Ljava/util/ArrayList;->size()I

    move-result v15

    const/16 v22, 0x1

    add-int/lit8 v15, v15, -0x1

    invoke-virtual {v12, v15}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v12

    check-cast v12, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v12, v12, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    move/from16 v15, v22

    :goto_961
    move-object/from16 v22, v3

    const/high16 v3, 0x41580000    # 13.5f

    .line 357
    invoke-static {v1, v10, v3, v7, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/16 v10, 0x11

    .line 358
    invoke-virtual {v3, v10}, Landroid/widget/TextView;->setGravity(I)V

    .line 359
    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v3, 0x41180000    # 9.5f

    const/4 v15, 0x0

    .line 360
    invoke-static {v1, v12, v3, v5, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    .line 361
    invoke-virtual {v3, v10}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v10, 0x40000000    # 2.0f

    .line 362
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v3, v15, v10, v15, v15}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 363
    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 364
    invoke-virtual {v9, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 366
    new-instance v0, Landroid/view/View;

    invoke-direct {v0, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 367
    iget-object v3, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget v3, v3, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    const/high16 v10, 0x40400000    # 3.0f

    invoke-static {v1, v3, v10}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v0, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 368
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    const/high16 v12, 0x42580000    # 54.0f

    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-direct {v3, v10, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v10, 0x41200000    # 10.0f

    .line 369
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    const/high16 v12, 0x41300000    # 11.0f

    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-virtual {v3, v10, v15, v12, v15}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 370
    invoke-virtual {v9, v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 372
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 373
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 374
    iget-object v10, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v10, v10, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    const/high16 v12, 0x41700000    # 15.0f

    const/4 v15, 0x1

    invoke-static {v1, v10, v12, v7, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v10

    const/4 v12, -0x2

    const/4 v15, 0x0

    move/from16 v23, v7

    const/high16 v7, 0x3f800000    # 1.0f

    .line 0
    invoke-static {v15, v12, v7, v3, v10}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    .line 376
    iget-object v7, v13, Lcom/etherealnymph/courseflow/AgendaScreen;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v10, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->session:Lcom/etherealnymph/courseflow/Store$Session;

    invoke-static {v7, v10}, Lcom/etherealnymph/courseflow/Store;->sessionSlotLabel(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v7

    iget-object v10, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget v10, v10, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    invoke-static {v1, v7, v10, v14}, Lcom/etherealnymph/courseflow/Ui;->pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v7

    invoke-virtual {v3, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 377
    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 378
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/high16 v7, 0x40c00000    # 6.0f

    .line 379
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    const/4 v10, 0x0

    invoke-virtual {v3, v10, v7, v10, v10}, Landroid/view/View;->setPadding(IIII)V

    .line 380
    iget-object v7, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v10, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->session:Lcom/etherealnymph/courseflow/Store$Session;

    invoke-static {v7, v10}, Lcom/etherealnymph/courseflow/Store;->effectiveLocation(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v7

    .line 381
    iget-object v10, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->course:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v12, v6, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;->session:Lcom/etherealnymph/courseflow/Store$Session;

    invoke-static {v10, v12}, Lcom/etherealnymph/courseflow/Store;->teacherLine(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;

    move-result-object v10

    .line 382
    invoke-virtual {v7}, Ljava/lang/String;->isEmpty()Z

    move-result v12

    if-nez v12, :cond_a3f

    const v12, 0x7f030011

    const/16 v15, 0xd

    .line 383
    invoke-static {v1, v12, v15, v5}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v12

    invoke-virtual {v3, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v12, 0x41380000    # 11.5f

    const/4 v15, 0x0

    move/from16 v25, v11

    move/from16 v11, v24

    .line 384
    invoke-static {v1, v7, v12, v11, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    const/high16 v12, 0x40800000    # 4.0f

    .line 385
    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    move-object/from16 v24, v14

    const/high16 v14, 0x41200000    # 10.0f

    invoke-static {v1, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v7, v12, v15, v14, v15}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 386
    invoke-virtual {v3, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_a46

    :cond_a3f
    move/from16 v25, v11

    move/from16 v11, v24

    move-object/from16 v24, v14

    const/4 v15, 0x0

    .line 388
    :goto_a46
    invoke-virtual {v10}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-nez v7, :cond_a6a

    const v7, 0x7f030018

    const/16 v12, 0xd

    .line 389
    invoke-static {v1, v7, v12, v5}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v7

    invoke-virtual {v3, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v7, 0x41380000    # 11.5f

    .line 390
    invoke-static {v1, v10, v7, v11, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    const/high16 v10, 0x40800000    # 4.0f

    .line 391
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v7, v10, v15, v15, v15}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 392
    invoke-virtual {v3, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 394
    :cond_a6a
    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 395
    iget-object v3, v8, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v3

    const/4 v7, 0x1

    if-le v3, v7, :cond_a8c

    .line 396
    invoke-virtual {v8}, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segmentLabel()Ljava/lang/String;

    move-result-object v3

    const/high16 v7, 0x41200000    # 10.0f

    invoke-static {v1, v3, v7, v5, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/high16 v7, 0x40a00000    # 5.0f

    .line 397
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v3, v15, v7, v15, v15}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 398
    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 400
    :cond_a8c
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v7, 0x3f800000    # 1.0f

    const/4 v8, -0x2

    invoke-direct {v3, v15, v8, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v9, v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/4 v0, 0x1

    .line 402
    invoke-virtual {v9, v0}, Landroid/view/View;->setClickable(Z)V

    .line 403
    new-instance v3, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    invoke-direct {v3, v13, v6, v0}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v9, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 204
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AgendaScreen;->cardLp()Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v0

    invoke-virtual {v4, v9, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v2, v2, 0x1

    move-object/from16 v0, v21

    move-object/from16 v3, v22

    move/from16 v7, v23

    move-object/from16 v14, v24

    move/from16 v24, v11

    move/from16 v11, v25

    goto/16 :goto_8d4

    .line 208
    :goto_aba
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const-string v2, "\u5f85\u529e"

    move-object/from16 v3, v24

    .line 209
    invoke-static {v1, v2, v3}, Lcom/etherealnymph/courseflow/Ui;->section(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v2

    const/high16 v4, 0x3f800000    # 1.0f

    const/4 v5, 0x0

    const/4 v6, -0x2

    .line 0
    invoke-static {v5, v6, v4, v0, v2}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v2, "\uff0b \u6dfb\u52a0"

    move/from16 v4, v25

    .line 212
    invoke-static {v1, v2, v4}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v2

    .line 213
    new-instance v4, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;

    const/4 v5, 0x3

    invoke-direct {v4, v13, v5}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/AgendaScreen;I)V

    invoke-virtual {v2, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 214
    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 215
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    invoke-direct {v2, v4, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v4, 0x41b00000    # 22.0f

    .line 217
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    iput v4, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    move-object/from16 v4, v22

    .line 218
    invoke-virtual {v4, v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 220
    invoke-virtual/range {v18 .. v18}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_b0c

    invoke-virtual/range {v17 .. v17}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_b0c

    const-string v0, "\u4eca\u5929\u6ca1\u6709\u5f85\u529e"

    const-string v1, "\u628a\u60f3\u505a\u7684\u4e8b\u5199\u4e0b\u6765\uff0c\u65f6\u95f4\u5230\u4e86\u4f1a\u63d0\u9192\u4f60\u3002"

    .line 221
    invoke-direct {v13, v0, v1}, Lcom/etherealnymph/courseflow/AgendaScreen;->emptyRow(Ljava/lang/String;Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v4, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_b7e

    .line 223
    :cond_b0c
    invoke-virtual/range {v18 .. v18}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_b5c

    .line 224
    invoke-virtual/range {v18 .. v18}, Ljava/util/ArrayList;->size()I

    move-result v0

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v5, "\u903e\u671f\u672a\u5b8c\u6210 \u00b7 "

    invoke-direct {v2, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    iget v2, v3, Lcom/etherealnymph/courseflow/Palette;->danger:I

    const/high16 v3, 0x41300000    # 11.0f

    const/4 v5, 0x1

    invoke-static {v1, v0, v3, v2, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/high16 v2, 0x41000000    # 8.0f

    .line 225
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v3, 0x40000000    # 2.0f

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/4 v3, 0x0

    invoke-virtual {v0, v3, v2, v3, v1}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 226
    invoke-virtual {v4, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 227
    invoke-virtual/range {v18 .. v18}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_b44
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_b5c

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {v13, v1}, Lcom/etherealnymph/courseflow/AgendaScreen;->todoRow(Lcom/etherealnymph/courseflow/Store$Todo;)Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AgendaScreen;->cardLp()Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v2

    invoke-virtual {v4, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto :goto_b44

    .line 229
    :cond_b5c
    invoke-virtual/range {v17 .. v17}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_b7e

    .line 230
    invoke-virtual/range {v17 .. v17}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_b66
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_b7e

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {v13, v1}, Lcom/etherealnymph/courseflow/AgendaScreen;->todoRow(Lcom/etherealnymph/courseflow/Store$Todo;)Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/AgendaScreen;->cardLp()Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v2

    invoke-virtual {v4, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto :goto_b66

    .line 79
    :cond_b7e
    :goto_b7e
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v1, 0x3f800000    # 1.0f

    const/4 v2, 0x0

    const/4 v3, -0x1

    invoke-direct {v0, v3, v2, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    move-object/from16 v2, v16

    move-object/from16 v1, v19

    invoke-virtual {v1, v2, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-object v1
.end method

.method public final onBack()Z
    .registers 3

    .line 622
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->weekMode:Z

    const/4 v1, 0x0

    if-eqz v0, :cond_e

    .line 623
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iput-boolean v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekMode:Z

    .line 624
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    const/4 p0, 0x1

    return p0

    :cond_e
    return v1
.end method
