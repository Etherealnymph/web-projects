.class public final Lcom/etherealnymph/courseflow/ScheduleScreen;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/MainActivity$Screen;


# instance fields
.field private final a:Lcom/etherealnymph/courseflow/MainActivity;

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private final table:Lcom/etherealnymph/courseflow/Store$Vault;

.field private weekMonday:Ljava/time/LocalDate;

.field private weekNo:I


# direct methods
.method public static synthetic $r8$lambda$238ZA9KeQTWZMKDip6m3V0dUCdc(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 286
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 287
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->loadSemesterTimetable()V

    return-void
.end method

.method public static synthetic $r8$lambda$23mENmgLbihcwVl0jQ5_fbDQ7Lg(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 1

    .line 138
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 138
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->slotManager(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$2SjMBK95cVtHIxMK--EPTjcoG9U(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 260
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 261
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 p1, 0x0

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->editCourse(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;)V

    return-void
.end method

.method public static synthetic $r8$lambda$BENqrtS185gRgT71Y0hOdWz03LU(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 264
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 265
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->slotManager(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$HE9SzFiiH5I9Nc-q7vCUdDlMmvY(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 277
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 278
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->exportTimetable()V

    return-void
.end method

.method public static synthetic $r8$lambda$K_kwQfna4t9FMNWJ7vGmn_HPNHI(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 2

    .line 167
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x0

    .line 167
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Pickers;->editCourse(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;)V

    return-void
.end method

.method public static synthetic $r8$lambda$MPvGt7iLw5abt9d11q6SnOCPchU(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Store$Course;Ljava/time/LocalDate;)V
    .registers 3

    .line 152
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 152
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/courseflow/Pickers;->courseDetail(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;Ljava/time/LocalDate;)V

    return-void
.end method

.method public static $r8$lambda$ND5G3ap17DCuLQDyUD7E-BFZjrk(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 20

    move-object/from16 v0, p0

    .line 177
    iget-object v1, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 177
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v2, Ljava/lang/String;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v2

    const/4 v3, 0x1

    if-nez v2, :cond_11

    move v4, v3

    goto :goto_19

    .line 178
    :cond_11
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v4

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Dates;->weekOf(Ljava/time/LocalDate;Ljava/time/LocalDate;)I

    move-result v4

    :goto_19
    const/16 v5, 0x14

    if-eqz v2, :cond_69

    .line 181
    iget-object v6, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v6, Ljava/util/ArrayList;

    invoke-virtual {v6}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v6

    :cond_25
    invoke-interface {v6}, Ljava/util/Iterator;->hasNext()Z

    move-result v7

    if-eqz v7, :cond_69

    invoke-interface {v6}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$Course;

    .line 182
    iget-object v7, v7, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v7

    :goto_37
    invoke-interface {v7}, Ljava/util/Iterator;->hasNext()Z

    move-result v8

    if-eqz v8, :cond_25

    invoke-interface {v7}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v8

    check-cast v8, Lcom/etherealnymph/courseflow/Store$Session;

    .line 183
    invoke-virtual {v8}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v8

    sget v9, Lcom/etherealnymph/courseflow/WeekSpec;->$r8$clinit:I

    if-eqz v8, :cond_63

    .line 111
    invoke-interface {v8}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object v8

    const/4 v9, 0x0

    :goto_50
    invoke-interface {v8}, Ljava/util/Iterator;->hasNext()Z

    move-result v10

    if-eqz v10, :cond_64

    invoke-interface {v8}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v10, v10, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    invoke-static {v9, v10}, Ljava/lang/Math;->max(II)I

    move-result v9

    goto :goto_50

    :cond_63
    const/4 v9, 0x0

    .line 183
    :cond_64
    invoke-static {v5, v9}, Ljava/lang/Math;->max(II)I

    move-result v5

    goto :goto_37

    .line 187
    :cond_69
    iget v6, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekNo:I

    invoke-static {v6, v4}, Ljava/lang/Math;->max(II)I

    move-result v6

    add-int/lit8 v6, v6, 0x3

    invoke-static {v5, v6}, Ljava/lang/Math;->max(II)I

    move-result v5

    const/16 v6, 0x28

    .line 188
    invoke-static {v6, v5}, Ljava/lang/Math;->min(II)I

    move-result v5

    .line 190
    new-instance v6, Lcom/etherealnymph/courseflow/Sheet;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/lang/String;

    .line 191
    invoke-static {v3, v4}, Ljava/lang/Math;->max(II)I

    move-result v7

    new-instance v8, Ljava/lang/StringBuilder;

    const-string v9, "\u7b2c\u4e00\u5468 "

    invoke-direct {v8, v9}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v8, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, " \u00b7 \u5f53\u524d\u7b2c "

    invoke-virtual {v8, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v7}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, " \u5468"

    invoke-virtual {v8, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    const-string v8, "\u5207\u6362\u5468\u6b21"

    iget-object v9, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v10, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-direct {v6, v9, v10, v8, v7}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const/4 v7, 0x0

    move-object v8, v7

    move v7, v3

    :goto_ac
    if-gt v3, v5, :cond_1e3

    add-int/lit8 v11, v3, -0x1

    .line 194
    rem-int/lit8 v11, v11, 0x3

    const/4 v12, -0x2

    if-nez v11, :cond_d4

    .line 195
    invoke-static {v9}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    if-ne v3, v7, :cond_bd

    move v11, v7

    goto :goto_be

    :cond_bd
    const/4 v11, 0x0

    .line 251
    :goto_be
    new-instance v13, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v14, -0x1

    invoke-direct {v13, v14, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    if-eqz v11, :cond_c9

    const/high16 v11, 0x41000000    # 8.0f

    goto :goto_cb

    :cond_c9
    const/high16 v11, 0x40a00000    # 5.0f

    .line 253
    :goto_cb
    invoke-static {v9, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    iput v11, v13, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 196
    invoke-virtual {v6, v8, v13}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/widget/LinearLayout;Landroid/widget/LinearLayout$LayoutParams;)V

    :cond_d4
    if-nez v2, :cond_df

    .line 198
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v11

    invoke-static {v11}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v11

    goto :goto_e0

    :cond_df
    move-object v11, v2

    .line 38
    :goto_e0
    invoke-static {v11}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v11

    int-to-long v12, v3

    const-wide/16 v14, 0x1

    sub-long/2addr v12, v14

    const-wide/16 v14, 0x0

    invoke-static {v14, v15, v12, v13}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v12

    invoke-virtual {v11, v12, v13}, Ljava/time/LocalDate;->plusWeeks(J)Ljava/time/LocalDate;

    move-result-object v11

    .line 199
    iget v12, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekNo:I

    if-ne v3, v12, :cond_f8

    move v12, v7

    goto :goto_f9

    :cond_f8
    const/4 v12, 0x0

    :goto_f9
    if-ne v3, v4, :cond_fc

    goto :goto_fd

    :cond_fc
    const/4 v7, 0x0

    .line 201
    :goto_fd
    invoke-static {v9}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v13

    const/16 v14, 0x11

    .line 202
    invoke-virtual {v13, v14}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v14, 0x40400000    # 3.0f

    .line 203
    invoke-static {v9, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    move-object/from16 v16, v2

    const/high16 v2, 0x41000000    # 8.0f

    move/from16 v17, v5

    invoke-static {v9, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v9, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v9, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v13, v15, v5, v14, v2}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v2, 0x41400000    # 12.0f

    iget v5, v10, Lcom/etherealnymph/courseflow/Palette;->ink:I

    iget v14, v10, Lcom/etherealnymph/courseflow/Palette;->primary:I

    if-eqz v12, :cond_135

    .line 205
    iget v15, v10, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    move-object/from16 v18, v8

    const v8, 0x3fb33333    # 1.4f

    invoke-static {v9, v15, v14, v8, v2}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v2

    goto :goto_148

    :cond_135
    move-object/from16 v18, v8

    .line 206
    invoke-static {v9, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    const/16 v8, 0x10

    invoke-static {v5, v8}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v8

    iget v15, v10, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    invoke-static {v9, v15, v2, v8}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v2

    .line 204
    :goto_148
    invoke-virtual {v13, v2}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 207
    new-instance v2, Ljava/lang/StringBuilder;

    const-string v8, "\u7b2c "

    invoke-direct {v2, v8}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    if-eqz v12, :cond_15f

    move v5, v14

    :cond_15f
    const/high16 v8, 0x41400000    # 12.0f

    const/4 v12, 0x1

    invoke-static {v9, v2, v8, v5, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    const/16 v5, 0x11

    .line 208
    invoke-virtual {v2, v5}, Landroid/widget/TextView;->setGravity(I)V

    .line 209
    invoke-virtual {v13, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 210
    invoke-static {v11}, Lcom/etherealnymph/courseflow/Dates;->monthDayDot(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v2

    move-object v5, v1

    const-wide/16 v0, 0x6

    .line 211
    invoke-virtual {v11, v0, v1}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->monthDayDot(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    const-string v1, " \u2013 "

    .line 0
    invoke-static {v2, v1, v0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    const/high16 v1, 0x41100000    # 9.0f

    .line 211
    iget v2, v10, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v8, 0x0

    .line 210
    invoke-static {v9, v0, v1, v2, v8}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/16 v1, 0x11

    .line 212
    invoke-virtual {v0, v1}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v2, 0x40400000    # 3.0f

    .line 213
    invoke-static {v9, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v8, v2, v8, v8}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 214
    invoke-virtual {v13, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    if-eqz v7, :cond_1af

    const-string v0, "\u672c\u5468"

    const/high16 v2, 0x41000000    # 8.0f

    const/4 v7, 0x1

    .line 216
    invoke-static {v9, v0, v2, v14, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    .line 217
    invoke-virtual {v0, v1}, Landroid/widget/TextView;->setGravity(I)V

    .line 218
    invoke-virtual {v13, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_1b0

    :cond_1af
    const/4 v7, 0x1

    .line 221
    :goto_1b0
    invoke-virtual {v13, v7}, Landroid/view/View;->setClickable(Z)V

    .line 222
    new-instance v0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda2;

    move-object/from16 v1, p0

    invoke-direct {v0, v1, v3, v4, v6}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;IILcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v13, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 227
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v2, 0x3f800000    # 1.0f

    const/4 v7, -0x2

    const/4 v8, 0x0

    invoke-direct {v0, v8, v7, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v2, 0x40000000    # 2.0f

    .line 229
    invoke-static {v9, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {v9, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v7, v8, v2, v8}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    move-object/from16 v8, v18

    .line 230
    invoke-virtual {v8, v13, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v3, v3, 0x1

    const/4 v7, 0x1

    move-object v0, v1

    move-object v1, v5

    move-object/from16 v2, v16

    move/from16 v5, v17

    goto/16 :goto_ac

    :cond_1e3
    move-object v1, v0

    move/from16 v17, v5

    .line 232
    rem-int/lit8 v5, v17, 0x3

    if-eqz v5, :cond_203

    rsub-int/lit8 v0, v5, 0x3

    const/4 v2, 0x0

    :goto_1ed
    if-ge v2, v0, :cond_203

    .line 235
    new-instance v3, Landroid/view/View;

    invoke-direct {v3, v9}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v5, 0x3f800000    # 1.0f

    const/4 v7, 0x0

    const/4 v11, 0x1

    invoke-direct {v4, v7, v11, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v8, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v2, v2, 0x1

    goto :goto_1ed

    .line 238
    :cond_203
    iget v0, v9, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    if-eqz v0, :cond_21a

    const-string v0, "\u56de\u5230\u672c\u5468"

    .line 239
    invoke-static {v9, v0, v10}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 240
    new-instance v2, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/16 v3, 0xd

    invoke-direct {v2, v1, v6, v3}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v0, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 245
    invoke-virtual {v6, v0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 247
    :cond_21a
    invoke-virtual {v6}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$O2GU7uuTrZEdmx32Py8mx8MVGHk(Lcom/etherealnymph/courseflow/ScheduleScreen;IILcom/etherealnymph/courseflow/Sheet;)V
    .registers 4

    sub-int/2addr p1, p2

    .line 223
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 223
    iput p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 224
    invoke-virtual {p3}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 225
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$RymCniUP3DQKILta_c3d9g8pG3Q(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 1

    .line 55
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 55
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->toggleTheme()V

    return-void
.end method

.method public static $r8$lambda$UJlGktkskt93xYA3vlQsujqpm6k(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 6

    .line 258
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 258
    iget-object v1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 258
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/lang/String;

    const-string v3, "  \u00b7  \u7b2c\u4e00\u5468 "

    .line 0
    invoke-static {v2, v3, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 258
    iget-object v2, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v4, "\u8bfe\u7a0b\u8868"

    invoke-direct {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 259
    new-instance v1, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;

    const/4 v2, 0x0

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v2, 0x7f03001a

    const-string v3, "\u6dfb\u52a0\u8bfe\u7a0b"

    const-string v4, "\u8bfe\u7a0b\u540d\u79f0\u3001\u5730\u70b9\u3001\u591a\u4f4d\u6559\u5e08\u4e0e\u4e0a\u8bfe\u65f6\u95f4"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 263
    new-instance v1, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;

    const/4 v2, 0x1

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v2, 0x7f03000b

    const-string v3, "\u7ba1\u7406\u65f6\u95f4\u6bb5"

    const-string v4, "\u652f\u6301\u4e00\u4e2a\u65f6\u95f4\u6bb5\u5305\u542b\u591a\u4e2a\u5206\u6bb5"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 267
    new-instance v1, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;

    const/4 v2, 0x2

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v2, 0x7f030006

    const-string v3, "\u5b66\u671f\u4e0e\u7b2c\u4e00\u5468"

    const-string v4, "\u8bbe\u7f6e\u5f00\u5b66\u65e5\u671f\u4e0e\u5b66\u671f\u540d\u79f0"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 271
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->divider()V

    .line 272
    new-instance v1, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;

    const/4 v2, 0x3

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v2, 0x7f03000d

    const-string v3, "\u5bfc\u5165 JSON \u8bfe\u7a0b\u8868"

    const-string v4, "\u4ece\u6587\u4ef6\u66ff\u6362\u5f53\u524d\u8bfe\u7a0b\u8868"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 276
    new-instance v1, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;

    const/4 v2, 0x4

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v2, 0x7f030023

    const-string v3, "\u5bfc\u51fa JSON \u8bfe\u7a0b\u8868"

    const-string v4, "\u751f\u6210\u53ef\u7f16\u8f91\u3001\u53ef\u5907\u4efd\u7684 JSON \u6587\u4ef6"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 280
    new-instance v1, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;

    const/4 v2, 0x5

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v2, 0x7f030010

    const-string v3, "JSON \u683c\u5f0f"

    const-string v4, "\u67e5\u770b\u5f53\u524d\u8bfe\u7a0b\u8868\u7684\u5b8c\u6574\u7ed3\u6784"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 284
    new-instance v1, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;

    const/4 v2, 0x6

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const p0, 0x7f03001f

    const-string v2, "\u8f7d\u5165\u5185\u7f6e\u8bfe\u8868"

    const-string v3, "\u6bcf\u5468 7 \u5929 \u00b7 11 \u8282\u4f5c\u606f"

    invoke-static {v0, p0, v2, v3, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 289
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$atc8oohSItKf-GZAYbAEopkTB40(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 273
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 274
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importTimetable()V

    return-void
.end method

.method public static synthetic $r8$lambda$gS9SWb8Hs_5Km6_9URrg52kXwwM(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 2

    .line 103
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 103
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    add-int/lit8 v0, v0, -0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 104
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$gXa2eIdsJiuU2fCiojMxpiWhsqk(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 268
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 269
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->editTerm(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$gXcEm-LtmMd1ARo3pj6k3h5K_7o(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 2

    .line 84
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x0

    .line 84
    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 85
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$gmVoA0Gm0MRwPW3Ds1K7La0v3lw(Lcom/etherealnymph/courseflow/ScheduleScreen;)V
    .registers 2

    .line 120
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 120
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    add-int/lit8 v0, v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 121
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public static synthetic $r8$lambda$iQFwGpbyrRa5vooMmvJCJ1-f6hI(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 281
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 282
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->showTimetableFormat(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void
.end method

.method public static synthetic $r8$lambda$zOqhzC9Xv0yyBmj0LkEVXirORgc(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 3

    .line 241
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x0

    .line 241
    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 242
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 243
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    return-void
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 6

    .line 26
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 27
    iput-object p1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 28
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    .line 29
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v1

    iput-object v1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 30
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iput-object v0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 31
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v0, Ljava/lang/String;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v0

    .line 32
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v1

    .line 33
    iget p1, p1, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    int-to-long v2, p1

    invoke-virtual {v1, v2, v3}, Ljava/time/LocalDate;->plusWeeks(J)Ljava/time/LocalDate;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekMonday:Ljava/time/LocalDate;

    if-nez v0, :cond_32

    const/4 p1, 0x0

    goto :goto_3c

    :cond_32
    const-wide/16 v1, 0x3

    .line 34
    invoke-virtual {p1, v1, v2}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object p1

    invoke-static {v0, p1}, Lcom/etherealnymph/courseflow/Dates;->weekOf(Ljava/time/LocalDate;Ljava/time/LocalDate;)I

    move-result p1

    :goto_3c
    iput p1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekNo:I

    return-void
.end method

.method static addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V
    .registers 16

    .line 293
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dialog()Landroid/app/Dialog;

    move-result-object v0

    invoke-virtual {v0}, Landroid/app/Dialog;->getContext()Landroid/content/Context;

    move-result-object v0

    .line 296
    :goto_8
    instance-of v1, v0, Landroid/content/ContextWrapper;

    if-eqz v1, :cond_1a

    .line 297
    move-object v1, v0

    check-cast v1, Landroid/content/ContextWrapper;

    .line 298
    invoke-virtual {v1}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object v1

    if-eqz v1, :cond_1a

    if-ne v1, v0, :cond_18

    goto :goto_1a

    :cond_18
    move-object v0, v1

    goto :goto_8

    .line 302
    :cond_1a
    :goto_1a
    instance-of v1, v0, Lcom/etherealnymph/courseflow/MainActivity;

    if-nez v1, :cond_1f

    return-void

    .line 303
    :cond_1f
    check-cast v0, Lcom/etherealnymph/courseflow/MainActivity;

    .line 304
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v1

    .line 305
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x40000000    # 2.0f

    .line 306
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x41000000    # 8.0f

    invoke-static {v0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {v0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v2, v4, v6, v7, v8}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v4, 0x41500000    # 13.0f

    .line 307
    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    int-to-float v4, v4

    iget v6, v1, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/16 v7, 0x10

    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v6

    const/4 v7, 0x0

    invoke-static {v0, v7, v4, v6}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v4

    invoke-virtual {v2, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 308
    new-instance v4, Landroid/widget/FrameLayout;

    invoke-direct {v4, v0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 309
    iget v6, v1, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const/high16 v8, 0x41400000    # 12.0f

    invoke-static {v0, v6, v8}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v6

    invoke-virtual {v4, v6}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/16 v6, 0x12

    .line 310
    iget v9, v1, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v0, p1, v6, v9}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object p1

    .line 311
    new-instance v6, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v9, 0x41900000    # 18.0f

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-direct {v6, v10, v9}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v9, 0x11

    .line 312
    iput v9, v6, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 313
    invoke-virtual {v4, p1, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 314
    new-instance p1, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v6, 0x42200000    # 40.0f

    invoke-static {v0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-static {v0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-direct {p1, v10, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v4, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 315
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object p1

    .line 316
    invoke-static {v0, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {v0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {p1, v4, v7, v5, v7}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v4, 0x41600000    # 14.0f

    .line 317
    iget v5, v1, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v6, 0x1

    invoke-static {v0, p2, v4, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p2

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 p2, 0x41300000    # 11.0f

    .line 319
    iget v1, v1, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v0, p3, p2, v1, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object p2

    const/high16 p3, 0x40400000    # 3.0f

    .line 320
    invoke-static {v0, p3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p3

    invoke-virtual {p2, v7, p3, v7, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 321
    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 323
    new-instance p2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 p3, -0x2

    const/high16 v4, 0x3f800000    # 1.0f

    invoke-direct {p2, v7, p3, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const p1, 0x7f030009

    .line 325
    invoke-static {v0, p1, v9, v1}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object p1

    invoke-virtual {v2, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 326
    invoke-virtual {v2, v6}, Landroid/view/View;->setClickable(Z)V

    .line 327
    new-instance p1, Landroid/widget/LinearLayout$LayoutParams;

    const/4 p2, -0x1

    invoke-direct {p1, p2, p3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 329
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    iput p2, p1, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 330
    new-instance p2, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;

    invoke-direct {p2, p4, v7}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;-><init>(Ljava/lang/Runnable;I)V

    invoke-virtual {v2, p2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 331
    invoke-virtual {p0, v2, p1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/widget/LinearLayout;Landroid/widget/LinearLayout$LayoutParams;)V

    return-void
.end method


# virtual methods
.method public final build()Landroid/view/View;
    .registers 18

    move-object/from16 v0, p0

    .line 39
    iget-object v1, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/4 v3, 0x0

    .line 40
    invoke-virtual {v2, v3}, Landroid/view/ViewGroup;->setClipChildren(Z)V

    .line 42
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const/high16 v5, 0x41900000    # 18.0f

    .line 43
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v7, 0x40400000    # 3.0f

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v4, v6, v8, v5, v3}, Landroid/view/View;->setPadding(IIII)V

    .line 44
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v6, -0x1

    const/4 v8, -0x2

    invoke-direct {v5, v6, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 47
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    const/16 v9, 0x10

    .line 48
    invoke-virtual {v5, v9}, Landroid/widget/LinearLayout;->setGravity(I)V

    const-string v9, "\u8bfe\u8868"

    .line 49
    iget-object v10, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v1, v9, v10}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v9

    const/high16 v11, 0x3f800000    # 1.0f

    .line 0
    invoke-static {v3, v8, v11, v5, v9}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    .line 52
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/MainActivity;->isDark()Z

    move-result v9

    if-eqz v9, :cond_4d

    const v9, 0x7f030020

    goto :goto_50

    :cond_4d
    const v9, 0x7f030014

    :goto_50
    iget v11, v10, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v1, v9, v11, v10, v3}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v9

    const-string v12, "\u5207\u6362\u65e5\u95f4 / \u591c\u95f4"

    .line 54
    invoke-virtual {v9, v12}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 55
    new-instance v12, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    invoke-direct {v12, v0, v3}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v9, v12}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 56
    invoke-virtual {v5, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const v9, 0x7f030015

    .line 57
    invoke-static {v1, v9, v11, v10, v3}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v9

    const-string v12, "\u66f4\u591a\u8bfe\u8868\u64cd\u4f5c"

    .line 58
    invoke-virtual {v9, v12}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 59
    new-instance v12, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    const/4 v13, 0x1

    invoke-direct {v12, v0, v13}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v9, v12}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 60
    invoke-virtual {v5, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 61
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v9, v6, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v5, v9}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 63
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 65
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 66
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v9, v6, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v6, 0x40a00000    # 5.0f

    .line 68
    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    iput v6, v9, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 69
    invoke-virtual {v4, v5, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 70
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v6

    .line 71
    iget v8, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekNo:I

    const-string v9, "\u7b2c "

    if-gtz v8, :cond_aa

    const-string v8, "\u5b66\u671f\u524d"

    goto :goto_bb

    :cond_aa
    new-instance v12, Ljava/lang/StringBuilder;

    invoke-direct {v12, v9}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v12, v8}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v8, " \u5468"

    invoke-virtual {v12, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    :goto_bb
    const/high16 v12, 0x41d80000    # 27.0f

    .line 93
    iget v14, v10, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v1, v8, v12, v14, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const v12, 0x3c23d70a    # 0.01f

    .line 94
    invoke-virtual {v8, v12}, Landroid/widget/TextView;->setLetterSpacing(F)V

    const/high16 v12, 0x41980000    # 19.0f

    const/4 v13, 0x2

    .line 73
    invoke-virtual {v8, v13, v12}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 74
    invoke-virtual {v6, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 75
    iget-object v8, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->table:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v12, v8, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    const/high16 v13, 0x41280000    # 10.5f

    iget v15, v10, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v1, v12, v13, v15, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v12

    .line 76
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-virtual {v12, v3, v13, v3, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 77
    invoke-virtual {v6, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 78
    new-instance v12, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v13, -0x2

    const/high16 v15, 0x3f800000    # 1.0f

    invoke-direct {v12, v3, v13, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v5, v6, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 81
    iget v3, v1, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    iget v6, v10, Lcom/etherealnymph/courseflow/Palette;->primary:I

    if-eqz v3, :cond_10d

    const-string v3, "\u56de\u5230\u672c\u5468"

    const/4 v12, 0x1

    .line 82
    invoke-static {v1, v3, v10, v12}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v3

    .line 83
    new-instance v12, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    const/4 v13, 0x2

    invoke-direct {v12, v0, v13}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v3, v12}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 87
    invoke-virtual {v5, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_11a

    .line 88
    :cond_10d
    iget v3, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekNo:I

    if-lez v3, :cond_11a

    const-string v3, "\u672c\u5468"

    .line 89
    invoke-static {v1, v3, v6, v10}, Lcom/etherealnymph/courseflow/Ui;->pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v3

    .line 90
    invoke-virtual {v5, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 93
    :cond_11a
    :goto_11a
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/high16 v5, 0x41600000    # 14.0f

    .line 94
    iget v12, v10, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v13, v10, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v15, 0x3f800000    # 1.0f

    invoke-static {v1, v12, v13, v15, v5}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v3, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 95
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v15, 0x40000000    # 2.0f

    move-object/from16 v16, v8

    invoke-static {v1, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {v1, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-virtual {v3, v5, v8, v7, v15}, Landroid/view/View;->setPadding(IIII)V

    .line 96
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x1

    const/4 v8, -0x2

    invoke-direct {v5, v7, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v7, 0x41100000    # 9.0f

    .line 98
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    iput v7, v5, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 99
    invoke-virtual {v4, v3, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v4, 0x7f030008

    const/4 v5, 0x0

    .line 100
    invoke-static {v1, v4, v11, v10, v5}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v5, "\u4e0a\u4e00\u5468"

    .line 101
    invoke-virtual {v4, v5}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 102
    new-instance v5, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    const/4 v7, 0x3

    invoke-direct {v5, v0, v7}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 106
    invoke-virtual {v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 107
    iget v4, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekNo:I

    if-lez v4, :cond_185

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5, v9}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v4, " \u5468  \u00b7  "

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    goto :goto_187

    :cond_185
    const-string v4, ""

    :goto_187
    iget-object v5, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekMonday:Ljava/time/LocalDate;

    .line 108
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Dates;->monthDayDot(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v5

    iget-object v7, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekMonday:Ljava/time/LocalDate;

    const-wide/16 v8, 0x6

    invoke-virtual {v7, v8, v9}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v7

    invoke-static {v7}, Lcom/etherealnymph/courseflow/Dates;->monthDayDot(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v7

    new-instance v8, Ljava/lang/StringBuilder;

    invoke-direct {v8}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, "\u2013"

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, " \u25be"

    invoke-virtual {v8, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    const/high16 v5, 0x41380000    # 11.5f

    const/4 v7, 0x1

    .line 109
    invoke-static {v1, v4, v5, v14, v7}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/16 v5, 0x11

    .line 110
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v7, 0x41200000    # 10.0f

    .line 111
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    int-to-float v8, v8

    const/16 v9, 0x16

    .line 112
    invoke-static {v6, v9}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v9

    const/4 v14, 0x0

    .line 111
    invoke-static {v1, v14, v8, v9}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v8

    invoke-virtual {v4, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const-string v8, "\u5207\u6362\u5468\u6b21"

    .line 113
    invoke-virtual {v4, v8}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 114
    new-instance v8, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    const/4 v9, 0x4

    invoke-direct {v8, v0, v9}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v4, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 115
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x42180000    # 38.0f

    .line 116
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v15, 0x3f800000    # 1.0f

    invoke-direct {v8, v14, v9, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 115
    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v4, 0x7f030009

    .line 117
    invoke-static {v1, v4, v11, v10, v14}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v8, "\u4e0b\u4e00\u5468"

    .line 118
    invoke-virtual {v4, v8}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 119
    new-instance v8, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    const/4 v9, 0x5

    invoke-direct {v8, v0, v9}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v4, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 123
    invoke-virtual {v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 125
    new-instance v3, Landroid/widget/FrameLayout;

    invoke-direct {v3, v1}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const/high16 v4, 0x41b00000    # 22.0f

    const/high16 v8, 0x3f800000    # 1.0f

    .line 126
    invoke-static {v1, v12, v13, v8, v4}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v3, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/4 v4, 0x1

    .line 127
    invoke-virtual {v3, v4}, Landroid/view/View;->setClipToOutline(Z)V

    .line 128
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v9, 0x0

    const/4 v11, -0x1

    invoke-direct {v4, v11, v9, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/high16 v8, 0x41400000    # 12.0f

    .line 130
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v4, v9, v11, v8, v7}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 131
    invoke-virtual {v2, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move-object/from16 v4, v16

    .line 133
    iget-object v7, v4, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_281

    const-string v4, "\u5148\u5b9a\u4e49\u4e00\u8282\u8bfe\u7684\u5f00\u59cb\u4e0e\u7ed3\u675f\u65f6\u95f4\uff0c\u518d\u5b89\u6392\u8bfe\u7a0b\u3002"

    const v7, 0x7f03000b

    const-string v8, "\u8fd8\u6ca1\u6709\u65f6\u95f4\u6bb5"

    .line 134
    invoke-static {v1, v7, v8, v4, v10}, Lcom/etherealnymph/courseflow/Ui;->emptyState(Lcom/etherealnymph/courseflow/MainActivity;ILjava/lang/String;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 136
    invoke-virtual {v4, v5}, Landroid/widget/LinearLayout;->setGravity(I)V

    const-string v7, "\u8bbe\u7f6e\u65f6\u95f4\u6bb5"

    .line 137
    invoke-static {v1, v7, v10}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v7

    .line 138
    new-instance v8, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    const/4 v9, 0x6

    invoke-direct {v8, v0, v9}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v7, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 139
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x43300000    # 176.0f

    .line 140
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/4 v11, -0x2

    invoke-direct {v8, v9, v11}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 139
    invoke-virtual {v4, v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 141
    new-instance v7, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v8, -0x1

    invoke-direct {v7, v8, v11}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    .line 143
    iput v5, v7, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 144
    invoke-virtual {v3, v4, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto :goto_2bf

    .line 146
    :cond_281
    new-instance v7, Landroid/widget/ScrollView;

    invoke-direct {v7, v1}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    const/4 v8, 0x0

    .line 147
    invoke-virtual {v7, v8}, Landroid/view/View;->setVerticalScrollBarEnabled(Z)V

    .line 148
    invoke-virtual {v7, v8}, Landroid/view/ViewGroup;->setClipToPadding(Z)V

    const/high16 v9, 0x40400000    # 3.0f

    .line 149
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v11, 0x42880000    # 68.0f

    invoke-static {v1, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-virtual {v7, v8, v9, v8, v11}, Landroid/view/View;->setPadding(IIII)V

    .line 150
    new-instance v8, Lcom/etherealnymph/courseflow/TimetableWeekView;

    invoke-direct {v8, v1, v10}, Lcom/etherealnymph/courseflow/TimetableWeekView;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;)V

    .line 151
    iget-object v9, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekMonday:Ljava/time/LocalDate;

    iget v11, v0, Lcom/etherealnymph/courseflow/ScheduleScreen;->weekNo:I

    new-instance v12, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    invoke-direct {v12, v0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;)V

    invoke-virtual {v8, v4, v9, v11, v12}, Lcom/etherealnymph/courseflow/TimetableWeekView;->setData(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/time/LocalDate;ILcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;)V

    .line 153
    new-instance v4, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v9, -0x1

    const/4 v11, -0x2

    invoke-direct {v4, v9, v11}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v7, v8, v4}, Landroid/widget/ScrollView;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 155
    new-instance v4, Landroid/widget/FrameLayout$LayoutParams;

    invoke-direct {v4, v9, v9}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v7, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 159
    :goto_2bf
    new-instance v4, Landroid/widget/FrameLayout;

    invoke-direct {v4, v1}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const/high16 v7, 0x41e00000    # 28.0f

    .line 160
    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v7, v7

    const/16 v8, 0x28

    iget v9, v10, Lcom/etherealnymph/courseflow/Palette;->onPrimary:I

    invoke-static {v9, v8}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v8

    invoke-static {v1, v6, v7, v8}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v6

    invoke-virtual {v4, v6}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v6, 0x41000000    # 8.0f

    .line 161
    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    int-to-float v6, v6

    invoke-virtual {v4, v6}, Landroid/view/View;->setElevation(F)V

    const/16 v6, 0x18

    const v7, 0x7f03001a

    .line 162
    invoke-static {v1, v7, v6, v9}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v6

    .line 163
    new-instance v7, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v8, 0x41c00000    # 24.0f

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-direct {v7, v9, v8}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    .line 164
    iput v5, v7, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 165
    invoke-virtual {v4, v6, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v5, "\u6dfb\u52a0\u8bfe\u7a0b"

    .line 166
    invoke-virtual {v4, v5}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 167
    new-instance v5, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;

    const/4 v6, 0x7

    invoke-direct {v5, v0, v6}, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/ScheduleScreen;I)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 168
    new-instance v0, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v5, 0x42580000    # 54.0f

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-direct {v0, v6, v5}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const v5, 0x800055

    .line 169
    iput v5, v0, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    const/high16 v5, 0x41800000    # 16.0f

    .line 170
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/4 v5, 0x0

    invoke-virtual {v0, v5, v5, v6, v1}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 171
    invoke-virtual {v3, v4, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-object v2
.end method

.method public final onBack()Z
    .registers 3

    .line 336
    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    const/4 v1, 0x0

    if-eqz v0, :cond_e

    .line 337
    iput v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 338
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    const/4 p0, 0x1

    return p0

    :cond_e
    return v1
.end method
