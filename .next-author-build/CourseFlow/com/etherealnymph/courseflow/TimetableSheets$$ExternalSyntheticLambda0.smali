.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Palette;

.field public final synthetic f$2:Ljava/lang/Object;

.field public final synthetic f$3:Landroid/widget/LinearLayout;

.field public final synthetic f$4:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;[Ljava/lang/Runnable;)V
    .registers 7

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$3:Landroid/widget/LinearLayout;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$2:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$4:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V
    .registers 7

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$2:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$3:Landroid/widget/LinearLayout;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$4:Ljava/lang/Object;

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 22

    move-object/from16 v0, p0

    iget v1, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object v2, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$3:Landroid/widget/LinearLayout;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$1:Lcom/etherealnymph/courseflow/Palette;

    iget-object v10, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v3, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$4:Ljava/lang/Object;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;->f$2:Ljava/lang/Object;

    packed-switch v1, :pswitch_data_148

    goto :goto_1a

    :pswitch_12
    check-cast v0, Lcom/etherealnymph/courseflow/Store$Vault;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Course;

    invoke-static {v10, v9, v0, v2, v3}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$tThpg1L7nb3B6npaPr8B1tNaN0k(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Landroid/widget/LinearLayout;Lcom/etherealnymph/courseflow/Store$Course;)V

    return-void

    :goto_1a
    check-cast v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-object v1, v3

    check-cast v1, [Ljava/lang/Runnable;

    .line 687
    invoke-virtual {v2}, Landroid/view/ViewGroup;->removeAllViews()V

    const/4 v11, 0x0

    move v12, v11

    .line 688
    :goto_24
    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v3

    if-ge v12, v3, :cond_146

    .line 689
    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v3, v12}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v3

    move-object v13, v3

    check-cast v13, Lcom/etherealnymph/courseflow/Store$Segment;

    .line 690
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v14

    .line 691
    iget v3, v9, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    iget v4, v9, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v15, 0x3f800000    # 1.0f

    const/high16 v8, 0x41500000    # 13.0f

    invoke-static {v10, v3, v4, v15, v8}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v14, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v3, 0x41000000    # 8.0f

    .line 692
    invoke-static {v10, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v7, 0x40e00000    # 7.0f

    invoke-static {v10, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x40800000    # 4.0f

    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v10, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v14, v3, v4, v5, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 693
    iget-object v3, v13, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    iget v6, v9, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v5, 0x1

    invoke-static {v10, v3, v8, v6, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/16 v3, 0x11

    .line 694
    invoke-virtual {v4, v3}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v8, 0x40c00000    # 6.0f

    .line 695
    invoke-static {v10, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {v10, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v4, v11, v3, v11, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 696
    iget v5, v9, Lcom/etherealnymph/courseflow/Palette;->surface:I

    const/high16 v3, 0x41100000    # 9.0f

    invoke-static {v10, v5, v3}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v7

    invoke-virtual {v4, v7}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 697
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x2

    invoke-direct {v7, v11, v8, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v4, v7}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 699
    new-instance v7, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;

    const/16 v18, 0x0

    const/16 v15, 0x11

    move-object v3, v7

    move-object v15, v4

    move-object v4, v10

    move/from16 v19, v5

    move-object v5, v9

    move/from16 v20, v6

    move-object v6, v13

    move-object v11, v7

    move/from16 v17, v12

    const/high16 v12, 0x40e00000    # 7.0f

    move-object v7, v1

    const/high16 v12, 0x41500000    # 13.0f

    move/from16 v8, v18

    invoke-direct/range {v3 .. v8}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Segment;[Ljava/lang/Runnable;I)V

    invoke-virtual {v15, v11}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 703
    invoke-virtual {v14, v15}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v3, "\u2014"

    const/high16 v4, 0x41400000    # 12.0f

    .line 704
    iget v11, v9, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v5, 0x0

    invoke-static {v10, v3, v4, v11, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    const/high16 v4, 0x40a00000    # 5.0f

    .line 705
    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v3, v6, v5, v4, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 706
    invoke-virtual {v14, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 707
    iget-object v3, v13, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    move/from16 v6, v20

    const/4 v4, 0x1

    invoke-static {v10, v3, v12, v6, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v12

    const/16 v3, 0x11

    .line 708
    invoke-virtual {v12, v3}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v3, 0x40c00000    # 6.0f

    .line 709
    invoke-static {v10, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {v10, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v12, v5, v4, v5, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    move/from16 v4, v19

    const/high16 v3, 0x41100000    # 9.0f

    .line 710
    invoke-static {v10, v4, v3}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v12, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 711
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v4, 0x3f800000    # 1.0f

    const/4 v15, -0x2

    invoke-direct {v3, v5, v15, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v12, v3}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 713
    new-instance v8, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;

    const/16 v16, 0x1

    move-object v3, v8

    move-object v4, v10

    move-object v5, v9

    move-object v6, v13

    move-object v15, v8

    move/from16 v8, v16

    invoke-direct/range {v3 .. v8}, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Segment;[Ljava/lang/Runnable;I)V

    invoke-virtual {v12, v15}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 717
    invoke-virtual {v14, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const v3, 0x7f03000c

    const/4 v12, 0x0

    .line 718
    invoke-static {v10, v3, v11, v9, v12}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v11

    const-string v3, "\u5220\u9664\u5206\u6bb5"

    .line 719
    invoke-virtual {v11, v3}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 720
    new-instance v15, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;

    const/4 v8, 0x5

    move-object v3, v15

    move-object v4, v0

    move-object v5, v10

    invoke-direct/range {v3 .. v8}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v11, v15}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 728
    invoke-virtual {v14, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 729
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    const/4 v5, -0x2

    invoke-direct {v3, v4, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v4, 0x40e00000    # 7.0f

    .line 731
    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    iput v4, v3, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 732
    invoke-virtual {v2, v14, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v3, v17, 0x1

    move v11, v12

    move v12, v3

    goto/16 :goto_24

    :cond_146
    return-void

    nop

    :pswitch_data_148
    .packed-switch 0x0
        :pswitch_12
    .end packed-switch
.end method
