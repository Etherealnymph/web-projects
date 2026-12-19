.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic f$0:Landroid/widget/LinearLayout;

.field public final synthetic f$1:[Ljava/time/LocalDate;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$3:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$4:[Ljava/lang/Runnable;

.field public final synthetic f$5:Ljava/time/LocalDate;

.field public final synthetic f$6:Lcom/etherealnymph/courseflow/Store;

.field public final synthetic f$7:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

.field public final synthetic f$8:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Landroid/widget/LinearLayout;[Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/lang/Runnable;Ljava/time/LocalDate;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 10

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$0:Landroid/widget/LinearLayout;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$1:[Ljava/time/LocalDate;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$4:[Ljava/lang/Runnable;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$5:Ljava/time/LocalDate;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$6:Lcom/etherealnymph/courseflow/Store;

    iput-object p8, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$7:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    iput-object p9, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 26

    move-object/from16 v0, p0

    .line 33
    iget-object v1, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$0:Landroid/widget/LinearLayout;

    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 34
    iget-object v2, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$1:[Ljava/time/LocalDate;

    const/4 v3, 0x0

    aget-object v4, v2, v3

    .line 35
    iget-object v5, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v5}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v6

    .line 36
    iget-object v7, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iget v8, v7, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const v9, 0x7f030008

    invoke-static {v5, v9, v8, v7, v3}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v8

    .line 37
    new-instance v9, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;

    iget-object v10, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$4:[Ljava/lang/Runnable;

    invoke-direct {v9, v2, v4, v10, v3}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;-><init>([Ljava/time/LocalDate;Ljava/time/LocalDate;[Ljava/lang/Runnable;I)V

    invoke-virtual {v8, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 41
    invoke-virtual {v6, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 42
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    const/16 v9, 0x11

    .line 43
    invoke-virtual {v8, v9}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 44
    invoke-virtual {v4}, Ljava/time/LocalDate;->getYear()I

    move-result v11

    invoke-virtual {v4}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v12

    new-instance v13, Ljava/lang/StringBuilder;

    invoke-direct {v13}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v13, v11}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v11, "\u5e74 "

    invoke-virtual {v13, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v12}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v11, "\u6708"

    invoke-virtual {v13, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v12

    const/high16 v13, 0x41900000    # 18.0f

    iget v14, v7, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v15, 0x1

    invoke-static {v5, v12, v13, v14, v15}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v12

    .line 46
    invoke-virtual {v12, v9}, Landroid/widget/TextView;->setGravity(I)V

    .line 47
    invoke-virtual {v8, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v9, ""

    .line 45
    :try_start_65
    new-instance v12, Landroid/icu/util/ChineseCalendar;

    invoke-direct {v12}, Landroid/icu/util/ChineseCalendar;-><init>()V

    const/16 v13, 0xc

    .line 46
    invoke-virtual {v4, v13, v3}, Ljava/time/LocalDate;->atTime(II)Ljava/time/LocalDateTime;

    move-result-object v3

    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v13

    invoke-virtual {v3, v13}, Ljava/time/LocalDateTime;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object v3

    .line 47
    invoke-interface {v3}, Ljava/time/chrono/ChronoZonedDateTime;->toInstant()Ljava/time/Instant;

    move-result-object v3
    :try_end_7c
    .catchall {:try_start_65 .. :try_end_7c} :catchall_119

    move v15, v14

    :try_start_7d
    invoke-virtual {v3}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide v13

    .line 46
    invoke-virtual {v12, v13, v14}, Landroid/icu/util/Calendar;->setTimeInMillis(J)V

    const/4 v3, 0x2

    .line 48
    invoke-virtual {v12, v3}, Landroid/icu/util/Calendar;->get(I)I

    move-result v3

    const/4 v13, 0x1

    add-int/2addr v3, v13

    const/16 v14, 0x16

    .line 49
    invoke-virtual {v12, v14}, Landroid/icu/util/Calendar;->get(I)I

    move-result v12

    if-ne v12, v13, :cond_95

    move v12, v13

    goto :goto_96

    :cond_95
    const/4 v12, 0x0

    :goto_96
    const/16 v14, 0xd

    new-array v13, v14, [Ljava/lang/String;

    const/16 v17, 0x0

    aput-object v9, v13, v17

    const-string v17, "\u6b63\u6708"

    const/16 v16, 0x1

    aput-object v17, v13, v16

    const-string v16, "\u4e8c\u6708"

    const/16 v17, 0x2

    aput-object v16, v13, v17

    const-string v16, "\u4e09\u6708"

    const/16 v17, 0x3

    aput-object v16, v13, v17

    const-string v16, "\u56db\u6708"

    const/16 v17, 0x4

    aput-object v16, v13, v17

    const-string v16, "\u4e94\u6708"

    const/16 v17, 0x5

    aput-object v16, v13, v17

    const-string v16, "\u516d\u6708"

    const/16 v17, 0x6

    aput-object v16, v13, v17

    const-string v16, "\u4e03\u6708"

    const/16 v17, 0x7

    aput-object v16, v13, v17

    const-string v16, "\u516b\u6708"

    const/16 v17, 0x8

    aput-object v16, v13, v17

    const-string v16, "\u4e5d\u6708"

    const/16 v17, 0x9

    aput-object v16, v13, v17

    const-string v16, "\u5341\u6708"

    const/16 v17, 0xa

    aput-object v16, v13, v17

    const-string v16, "\u51ac\u6708"

    const/16 v17, 0xb

    aput-object v16, v13, v17

    const-string v16, "\u814a\u6708"

    const/16 v17, 0xc

    aput-object v16, v13, v17
    :try_end_e6
    .catchall {:try_start_7d .. :try_end_e6} :catchall_116

    move-object/from16 v16, v9

    const/4 v9, 0x1

    if-lt v3, v9, :cond_f0

    if-ge v3, v14, :cond_f0

    .line 52
    :try_start_ed
    aget-object v3, v13, v3

    goto :goto_ff

    :cond_f0
    new-instance v9, Ljava/lang/StringBuilder;

    invoke-direct {v9}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v9, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    :goto_ff
    if-eqz v12, :cond_104

    const-string v9, "\u95f0"

    goto :goto_106

    :cond_104
    move-object/from16 v9, v16

    .line 53
    :goto_106
    new-instance v11, Ljava/lang/StringBuilder;

    invoke-direct {v11}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v11, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v11, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v11}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9
    :try_end_115
    .catchall {:try_start_ed .. :try_end_115} :catchall_11c

    goto :goto_11e

    :catchall_116
    move-object/from16 v16, v9

    goto :goto_11c

    :catchall_119
    move-object/from16 v16, v9

    move v15, v14

    :catchall_11c
    :goto_11c
    move-object/from16 v9, v16

    .line 48
    :goto_11e
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v3, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v9, " \u00b7 \u519c\u5386"

    invoke-virtual {v3, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    const/high16 v9, 0x41200000    # 10.0f

    iget v11, v7, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v12, 0x0

    invoke-static {v5, v3, v9, v11, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/16 v13, 0x11

    .line 50
    invoke-virtual {v3, v13}, Landroid/widget/TextView;->setGravity(I)V

    .line 51
    invoke-virtual {v8, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 52
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v13, -0x2

    const/high16 v14, 0x3f800000    # 1.0f

    invoke-direct {v3, v12, v13, v14}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v6, v8, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v3, 0x7f030009

    .line 54
    iget v8, v7, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v5, v3, v8, v7, v12}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v3

    .line 55
    new-instance v8, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;

    const/4 v12, 0x1

    invoke-direct {v8, v2, v4, v10, v12}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda7;-><init>([Ljava/time/LocalDate;Ljava/time/LocalDate;[Ljava/lang/Runnable;I)V

    invoke-virtual {v3, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 59
    invoke-virtual {v6, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 60
    invoke-virtual {v1, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 62
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const-string v16, "\u4e00"

    const-string v17, "\u4e8c"

    const-string v18, "\u4e09"

    const-string v19, "\u56db"

    const-string v20, "\u4e94"

    const-string v21, "\u516d"

    const-string v22, "\u65e5"

    .line 63
    filled-new-array/range {v16 .. v22}, [Ljava/lang/String;

    move-result-object v3

    const/4 v6, 0x0

    :goto_17a
    const/4 v8, 0x7

    if-ge v6, v8, :cond_19d

    .line 64
    aget-object v8, v3, v6

    const/4 v12, 0x1

    .line 65
    invoke-static {v5, v8, v9, v11, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/16 v9, 0x11

    .line 66
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setGravity(I)V

    .line 67
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x41c00000    # 24.0f

    invoke-static {v5, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    const/4 v13, 0x0

    invoke-direct {v9, v13, v12, v14}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v6, v6, 0x1

    const/high16 v9, 0x41200000    # 10.0f

    goto :goto_17a

    .line 69
    :cond_19d
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 71
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 72
    invoke-virtual {v4}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v3

    invoke-virtual {v3}, Ljava/time/DayOfWeek;->getValue()I

    move-result v3

    int-to-long v8, v3

    const-wide/16 v12, 0x1

    sub-long/2addr v8, v12

    invoke-virtual {v4, v8, v9}, Ljava/time/LocalDate;->minusDays(J)Ljava/time/LocalDate;

    move-result-object v3

    const/4 v6, 0x0

    .line 73
    :goto_1b5
    iget-object v8, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$7:Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/Sheet;

    iget v12, v7, Lcom/etherealnymph/courseflow/Palette;->accent:I

    iget v13, v7, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/4 v14, 0x6

    if-ge v6, v14, :cond_35c

    .line 74
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v14

    const/16 v16, 0x0

    move/from16 v17, v15

    move/from16 v24, v16

    move/from16 v16, v11

    move/from16 v11, v24

    :goto_1ce
    const/4 v15, 0x7

    if-ge v11, v15, :cond_33b

    move-object v15, v1

    move-object/from16 v18, v2

    const-wide/16 v1, 0x1

    .line 77
    invoke-virtual {v3, v1, v2}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v1

    .line 78
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    move-object/from16 v19, v1

    const/16 v1, 0x11

    .line 79
    invoke-virtual {v2, v1}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v1, 0x40800000    # 4.0f

    move-object/from16 v20, v15

    .line 80
    invoke-static {v5, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v5, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    move-object/from16 v21, v10

    const/4 v10, 0x0

    invoke-virtual {v2, v10, v15, v10, v1}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v1, 0x42500000    # 52.0f

    .line 81
    invoke-static {v5, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v2, v1}, Landroid/view/View;->setMinimumHeight(I)V

    .line 82
    invoke-virtual {v3}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v1

    invoke-virtual {v4}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v10

    if-ne v1, v10, :cond_20c

    const/4 v1, 0x1

    goto :goto_20d

    :cond_20c
    const/4 v1, 0x0

    .line 83
    :goto_20d
    iget-object v10, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$5:Ljava/time/LocalDate;

    invoke-virtual {v3, v10}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v10

    .line 84
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v15

    invoke-virtual {v3, v15}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v15

    if-eqz v1, :cond_220

    const/high16 v1, 0x3f800000    # 1.0f

    goto :goto_223

    :cond_220
    const v1, 0x3e99999a    # 0.3f

    .line 85
    :goto_223
    invoke-virtual {v2, v1}, Landroid/view/View;->setAlpha(F)V

    if-eqz v10, :cond_23b

    .line 87
    iget v1, v7, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    move-object/from16 v22, v4

    const v4, 0x3fa66666    # 1.3f

    move/from16 v23, v12

    const/high16 v12, 0x41200000    # 10.0f

    invoke-static {v5, v1, v13, v4, v12}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v1

    invoke-virtual {v2, v1}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    goto :goto_24c

    :cond_23b
    move-object/from16 v22, v4

    move/from16 v23, v12

    const/high16 v1, 0x41200000    # 10.0f

    if-eqz v15, :cond_24c

    .line 89
    iget v4, v7, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {v5, v4, v1}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v1

    invoke-virtual {v2, v1}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 91
    :cond_24c
    :goto_24c
    invoke-virtual {v3}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result v1

    invoke-static {v1}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v1

    if-eqz v10, :cond_257

    goto :goto_259

    :cond_257
    if-eqz v15, :cond_25b

    :goto_259
    move v4, v13

    goto :goto_25d

    :cond_25b
    move/from16 v4, v17

    :goto_25d
    if-nez v10, :cond_264

    if-eqz v15, :cond_262

    goto :goto_264

    :cond_262
    const/4 v10, 0x0

    goto :goto_265

    :cond_264
    :goto_264
    const/4 v10, 0x1

    :goto_265
    const/high16 v12, 0x41500000    # 13.0f

    invoke-static {v5, v1, v12, v4, v10}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/16 v4, 0x11

    .line 93
    invoke-virtual {v1, v4}, Landroid/widget/TextView;->setGravity(I)V

    .line 94
    invoke-virtual {v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 95
    iget-object v1, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda6;->f$6:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {v1}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 1111
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v4

    .line 1112
    iget-object v10, v1, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v10, v10, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {v10}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v10

    :cond_284
    invoke-interface {v10}, Ljava/util/Iterator;->hasNext()Z

    move-result v12

    if-eqz v12, :cond_29b

    invoke-interface {v10}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v12

    check-cast v12, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 1113
    iget-object v15, v12, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    invoke-virtual {v15, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v15

    if-eqz v15, :cond_284

    iget-object v4, v12, Lcom/etherealnymph/courseflow/Store$Holiday;->name:Ljava/lang/String;

    goto :goto_29f

    .line 1115
    :cond_29b
    invoke-static {v3}, Lcom/etherealnymph/courseflow/DefaultHolidays;->nameOf(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v4

    .line 96
    :goto_29f
    invoke-virtual {v1, v3}, Lcom/etherealnymph/courseflow/Store;->isMakeupWorkday(Ljava/time/LocalDate;)Z

    move-result v1

    .line 97
    invoke-static {v3}, Lcom/etherealnymph/courseflow/SolarTerms;->nameOf(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v10

    if-eqz v1, :cond_2ac

    const-string v12, "\u73ed"

    goto :goto_2c0

    .line 99
    :cond_2ac
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v12

    if-nez v12, :cond_2b4

    move-object v12, v4

    goto :goto_2c0

    .line 100
    :cond_2b4
    invoke-virtual {v10}, Ljava/lang/String;->isEmpty()Z

    move-result v12

    if-nez v12, :cond_2bc

    move-object v12, v10

    goto :goto_2c0

    .line 101
    :cond_2bc
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Pickers;->dayLabel(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v12

    :goto_2c0
    if-eqz v1, :cond_2c5

    .line 102
    iget v15, v7, Lcom/etherealnymph/courseflow/Palette;->blue:I

    goto :goto_2d8

    .line 103
    :cond_2c5
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v15

    if-nez v15, :cond_2ce

    move/from16 v15, v23

    goto :goto_2d8

    .line 104
    :cond_2ce
    invoke-virtual {v10}, Ljava/lang/String;->isEmpty()Z

    move-result v15

    if-nez v15, :cond_2d6

    move v15, v13

    goto :goto_2d8

    :cond_2d6
    move/from16 v15, v16

    :goto_2d8
    if-nez v1, :cond_2e9

    .line 106
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_2e9

    invoke-virtual {v10}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_2e7

    goto :goto_2e9

    :cond_2e7
    const/4 v1, 0x0

    goto :goto_2ea

    :cond_2e9
    :goto_2e9
    const/4 v1, 0x1

    :goto_2ea
    const/high16 v4, 0x40f00000    # 7.5f

    .line 105
    invoke-static {v5, v12, v4, v15, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/16 v4, 0x11

    .line 107
    invoke-virtual {v1, v4}, Landroid/widget/TextView;->setGravity(I)V

    const/4 v4, 0x1

    .line 108
    invoke-virtual {v1, v4}, Landroid/widget/TextView;->setSingleLine(Z)V

    .line 109
    sget-object v10, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    invoke-virtual {v1, v10}, Landroid/widget/TextView;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)V

    const/high16 v10, 0x3f800000    # 1.0f

    .line 110
    invoke-static {v5, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    const/4 v15, 0x0

    invoke-virtual {v1, v15, v12, v15, v15}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 111
    invoke-virtual {v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 112
    invoke-virtual {v2, v4}, Landroid/view/View;->setClickable(Z)V

    .line 113
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/4 v4, 0x4

    invoke-direct {v1, v8, v3, v9, v4}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v2, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 117
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v3, -0x2

    invoke-direct {v1, v15, v3, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 119
    invoke-static {v5, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {v5, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v1, v3, v15, v4, v15}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 120
    invoke-virtual {v14, v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v11, v11, 0x1

    move-object/from16 v2, v18

    move-object/from16 v3, v19

    move-object/from16 v1, v20

    move-object/from16 v10, v21

    move-object/from16 v4, v22

    move/from16 v12, v23

    goto/16 :goto_1ce

    :cond_33b
    move-object/from16 v20, v1

    move-object/from16 v18, v2

    move-object/from16 v22, v4

    move-object/from16 v21, v10

    const/4 v1, -0x2

    .line 122
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    invoke-direct {v2, v4, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    move-object/from16 v1, v18

    invoke-virtual {v1, v14, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v6, v6, 0x1

    move-object v2, v1

    move/from16 v11, v16

    move/from16 v15, v17

    move-object/from16 v1, v20

    move-object/from16 v4, v22

    goto/16 :goto_1b5

    :cond_35c
    move-object/from16 v21, v10

    move/from16 v23, v12

    move-object/from16 v24, v2

    move-object v2, v1

    move-object/from16 v1, v24

    .line 125
    invoke-virtual {v2, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 127
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const-string v1, "\u56de\u5230\u4eca\u5929"

    .line 128
    invoke-static {v5, v1, v13}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v1

    .line 129
    new-instance v3, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/4 v4, 0x4

    invoke-direct {v3, v8, v9, v4}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v1, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const/high16 v3, 0x3f800000    # 1.0f

    const/4 v4, -0x2

    const/4 v6, 0x0

    .line 0
    invoke-static {v6, v4, v3, v0, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v1, "\u8282\u5047\u65e5\u8bbe\u7f6e"

    move/from16 v3, v23

    .line 135
    invoke-static {v5, v1, v3}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v1

    .line 136
    new-instance v3, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/4 v4, 0x5

    move-object/from16 v6, v21

    invoke-direct {v3, v5, v6, v4}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v1, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 137
    invoke-virtual {v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 138
    invoke-virtual {v2, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void
.end method
