.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Landroid/widget/LinearLayout;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$3:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$4:[Ljava/lang/Runnable;

.field public final synthetic f$5:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Sheet;[Ljava/lang/Runnable;)V
    .registers 8

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$0:Landroid/widget/LinearLayout;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Store;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$5:Ljava/lang/Object;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$4:[Ljava/lang/Runnable;

    return-void
.end method

.method public synthetic constructor <init>(Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/lang/Runnable;Ljava/lang/Runnable;)V
    .registers 8

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$0:Landroid/widget/LinearLayout;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Store;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$4:[Ljava/lang/Runnable;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$5:Ljava/lang/Object;

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 17

    move-object/from16 v0, p0

    const/high16 v2, 0x41100000    # 9.0f

    const/high16 v3, 0x40a00000    # 5.0f

    const/high16 v6, 0x3f800000    # 1.0f

    iget v7, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object v8, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$3:Lcom/etherealnymph/courseflow/Palette;

    iget-object v15, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v14, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Store;

    iget-object v13, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$0:Landroid/widget/LinearLayout;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$5:Ljava/lang/Object;

    const/4 v12, 0x0

    const/high16 v11, 0x41400000    # 12.0f

    const/4 v10, 0x1

    packed-switch v7, :pswitch_data_250

    move-object v2, v13

    move-object v5, v14

    goto/16 :goto_140

    :pswitch_1f
    iget-object v0, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$4:[Ljava/lang/Runnable;

    move-object v7, v9

    check-cast v7, Ljava/lang/Runnable;

    .line 152
    invoke-virtual {v13}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 153
    iget-object v9, v14, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v9, v9, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {v9}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v9

    if-eqz v9, :cond_49

    const-string v9, "\u8fd8\u6ca1\u6709\u81ea\u5b9a\u4e49\u8282\u5047\u65e5\u3002\u5185\u7f6e\u8282\u65e5\u4f1a\u81ea\u52a8\u663e\u793a\uff1b\u8fd9\u91cc\u53ef\u8865\u5145\u8c03\u4f11\u4e0a\u73ed\u65e5\u3002"

    .line 154
    iget v1, v8, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v15, v9, v11, v1, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/high16 v9, 0x40c00000    # 6.0f

    .line 156
    invoke-static {v15, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v15, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v1, v12, v5, v12, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 157
    invoke-virtual {v13, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 159
    :cond_49
    iget-object v1, v14, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    new-instance v5, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    invoke-direct {v5, v10}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-static {v5}, Ljava/util/Comparator;->comparing(Ljava/util/function/Function;)Ljava/util/Comparator;

    move-result-object v5

    invoke-virtual {v1, v5}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 160
    iget-object v1, v14, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_61
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v5

    if-eqz v5, :cond_13f

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 161
    invoke-static {v15}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v9

    .line 162
    iget v4, v8, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v12, v8, Lcom/etherealnymph/courseflow/Palette;->line:I

    invoke-static {v15, v4, v12, v6, v11}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v9, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v4, 0x41300000    # 11.0f

    .line 163
    invoke-static {v15, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v15, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v15, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v15, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v9, v12, v11, v6, v3}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v3, 0x42480000    # 50.0f

    .line 164
    invoke-static {v15, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v9, v3}, Landroid/view/View;->setMinimumHeight(I)V

    .line 165
    iget-object v3, v5, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    iget-boolean v6, v5, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    if-eqz v6, :cond_a3

    iget v6, v8, Lcom/etherealnymph/courseflow/Palette;->blue:I

    goto :goto_a5

    :cond_a3
    iget v6, v8, Lcom/etherealnymph/courseflow/Palette;->accent:I

    :goto_a5
    invoke-static {v15, v3, v4, v6, v10}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/high16 v4, 0x42a80000    # 84.0f

    .line 166
    invoke-static {v15, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v3, v4}, Landroid/widget/TextView;->setMinWidth(I)V

    .line 167
    invoke-virtual {v9, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 168
    invoke-static {v15}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 169
    iget-object v4, v5, Lcom/etherealnymph/courseflow/Store$Holiday;->name:Ljava/lang/String;

    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_cb

    iget-boolean v4, v5, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    if-eqz v4, :cond_c8

    const-string v4, "\u8c03\u4f11\u4e0a\u73ed"

    goto :goto_cd

    :cond_c8
    const-string v4, "\u8282\u5047\u65e5"

    goto :goto_cd

    :cond_cb
    iget-object v4, v5, Lcom/etherealnymph/courseflow/Store$Holiday;->name:Ljava/lang/String;

    :goto_cd
    const/high16 v6, 0x41480000    # 12.5f

    iget v11, v8, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v15, v4, v6, v11, v10}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 171
    iget-boolean v4, v5, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    if-eqz v4, :cond_df

    const-string v4, "\u8c03\u4f11\u4e0a\u73ed\u65e5"

    goto :goto_e1

    :cond_df
    const-string v4, "\u4f11\u606f\u65e5"

    :goto_e1
    iget v6, v8, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v11, 0x41200000    # 10.0f

    const/4 v12, 0x0

    invoke-static {v15, v4, v11, v6, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 172
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v10, 0x3f800000    # 1.0f

    const/4 v11, -0x2

    invoke-direct {v4, v12, v11, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v9, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v3, 0x7f03000c

    .line 174
    invoke-static {v15, v3, v6, v8, v12}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v3

    .line 175
    new-instance v4, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;

    move-object v6, v9

    move-object v9, v4

    const/4 v11, 0x1

    move-object v10, v14

    const/high16 v2, 0x41400000    # 12.0f

    move-object v11, v5

    move v5, v12

    move-object v12, v15

    move-object v2, v13

    move-object v13, v0

    move-object v5, v14

    move-object v14, v7

    invoke-direct/range {v9 .. v14}, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Store$Holiday;Lcom/etherealnymph/courseflow/MainActivity;[Ljava/lang/Runnable;Ljava/lang/Runnable;)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 182
    invoke-virtual {v6, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 183
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    const/4 v9, -0x2

    invoke-direct {v3, v4, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v4, 0x41200000    # 10.0f

    .line 185
    invoke-static {v15, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    iput v9, v3, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    const/high16 v4, 0x3f800000    # 1.0f

    .line 186
    invoke-static {v15, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    iput v9, v3, Landroid/widget/LinearLayout$LayoutParams;->bottomMargin:I

    .line 187
    invoke-virtual {v2, v6, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move-object v13, v2

    move-object v14, v5

    const/high16 v2, 0x41100000    # 9.0f

    const/high16 v3, 0x40a00000    # 5.0f

    const/high16 v6, 0x3f800000    # 1.0f

    const/4 v10, 0x1

    const/high16 v11, 0x41400000    # 12.0f

    const/4 v12, 0x0

    goto/16 :goto_61

    :cond_13f
    return-void

    .line 0
    :goto_140
    check-cast v9, Lcom/etherealnymph/courseflow/Sheet;

    .line 594
    invoke-virtual {v2}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 595
    iget-object v1, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 596
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v3

    const/high16 v4, 0x41500000    # 13.0f

    if-eqz v3, :cond_15f

    const-string v3, "\u8fd8\u6ca1\u6709\u65f6\u95f4\u6bb5\u3002\u6dfb\u52a0\u4e00\u8282\u8bfe\u7684\u5f00\u59cb\u4e0e\u7ed3\u675f\u65f6\u95f4\u3002"

    .line 597
    iget v5, v8, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v6, 0x0

    invoke-static {v15, v3, v4, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_15f
    const/4 v12, 0x0

    .line 599
    :goto_160
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v3

    if-ge v12, v3, :cond_24e

    .line 600
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v3, v12}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    .line 601
    invoke-static {v15}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 602
    iget v6, v8, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    iget v7, v8, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v10, 0x41600000    # 14.0f

    const/high16 v11, 0x3f800000    # 1.0f

    invoke-static {v15, v6, v7, v11, v10}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v6

    invoke-virtual {v5, v6}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v6, 0x41400000    # 12.0f

    .line 603
    invoke-static {v15, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    const/high16 v10, 0x41100000    # 9.0f

    invoke-static {v15, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    const/high16 v13, 0x40a00000    # 5.0f

    invoke-static {v15, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v15, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-virtual {v5, v7, v11, v14, v13}, Landroid/view/View;->setPadding(IIII)V

    add-int/lit8 v12, v12, 0x1

    .line 604
    invoke-static {v12}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v7

    iget v11, v8, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/4 v13, 0x1

    invoke-static {v15, v7, v6, v11, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    const/16 v11, 0x11

    .line 605
    invoke-virtual {v7, v11}, Landroid/widget/TextView;->setGravity(I)V

    .line 606
    iget v11, v8, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    invoke-static {v15, v11, v10}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v11

    invoke-virtual {v7, v11}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v11, 0x41f00000    # 30.0f

    .line 607
    invoke-static {v15, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v7, v14}, Landroid/widget/TextView;->setMinWidth(I)V

    .line 608
    invoke-static {v15, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-virtual {v7, v11}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 609
    invoke-virtual {v5, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 610
    invoke-static {v15}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    const/high16 v11, 0x41200000    # 10.0f

    .line 611
    invoke-static {v15, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    const/4 v6, 0x0

    invoke-virtual {v7, v14, v6, v6, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 612
    iget-object v14, v3, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    iget v10, v8, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v15, v14, v4, v10, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v10

    invoke-virtual {v7, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 613
    invoke-virtual {v3}, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segmentLabel()Ljava/lang/String;

    move-result-object v10

    const/high16 v14, 0x41280000    # 10.5f

    .line 614
    iget v4, v8, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v15, v10, v14, v4, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v10

    const/high16 v14, 0x40400000    # 3.0f

    .line 615
    invoke-static {v15, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v10, v6, v14, v6, v6}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 616
    invoke-virtual {v7, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 617
    new-instance v10, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v11, 0x3f800000    # 1.0f

    const/4 v14, -0x2

    invoke-direct {v10, v6, v14, v11}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v5, v7, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v7, 0x7f03000e

    .line 618
    iget v10, v8, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v15, v7, v10, v8, v6}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v7

    const-string v10, "\u7f16\u8f91\u65f6\u95f4\u6bb5"

    .line 619
    invoke-virtual {v7, v10}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 620
    new-instance v10, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    invoke-direct {v10, v15, v9, v3}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;)V

    invoke-virtual {v7, v10}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 621
    invoke-virtual {v5, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const v7, 0x7f030022

    .line 622
    invoke-static {v15, v7, v4, v8, v6}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v7, "\u5220\u9664\u65f6\u95f4\u6bb5"

    .line 623
    invoke-virtual {v4, v7}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 624
    new-instance v7, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;

    iget-object v10, v0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda0;->f$4:[Ljava/lang/Runnable;

    invoke-direct {v7, v15, v9, v3, v10}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;[Ljava/lang/Runnable;)V

    invoke-virtual {v4, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 625
    invoke-virtual {v5, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 626
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    const/4 v7, -0x2

    invoke-direct {v3, v4, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v10, 0x40e00000    # 7.0f

    .line 628
    invoke-static {v15, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    iput v10, v3, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 629
    invoke-virtual {v2, v5, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/high16 v4, 0x41500000    # 13.0f

    goto/16 :goto_160

    :cond_24e
    return-void

    nop

    :pswitch_data_250
    .packed-switch 0x0
        :pswitch_1f
    .end packed-switch
.end method
